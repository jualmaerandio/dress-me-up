
import { GoogleGenAI } from "@google/genai";

export class GeminiService {
  private static instance: GeminiService;

  private constructor() {}

  public static getInstance(): GeminiService {
    if (!this.instance) {
      this.instance = new GeminiService();
    }
    return this.instance;
  }

  /**
   * Resizes an image if it exceeds a certain dimension to prevent payload errors.
   */
  private async resizeImage(base64: string, maxDim: number = 1024): Promise<string> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width <= maxDim && height <= maxDim) {
          resolve(base64);
          return;
        }

        if (width > height) {
          height = (height / width) * maxDim;
          width = maxDim;
        } else {
          width = (width / height) * maxDim;
          height = maxDim;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = base64;
    });
  }

  /**
   * Executes an API call with exponential backoff retry logic.
   */
  private async callWithRetry<T>(fn: () => Promise<T>, retries: number = 3): Promise<T> {
    let lastError: any;
    for (let i = 0; i < retries; i++) {
      try {
        return await fn();
      } catch (err: any) {
        lastError = err;
        const errStr = JSON.stringify(err);
        const isRetryable = errStr.includes('500') || errStr.includes('xhr') || errStr.includes('fetch');
        // Do not retry 403s as they are permission/billing based
        if (!isRetryable || errStr.includes('403') || i === retries - 1) break;
        await new Promise(r => setTimeout(r, Math.pow(2, i) * 1000));
      }
    }
    throw lastError;
  }

  /**
   * Processes an image based on selected style and parameters.
   */
  async transformImage(
    base64Image: string,
    stylePrompt: string,
    aspectRatio: string,
    remaster: boolean,
    modelName: string = 'gemini-2.5-flash-image'
  ): Promise<string> {
    const optimizedImage = await this.resizeImage(base64Image);
    const imageData = optimizedImage.split(',')[1];
    const mimeType = optimizedImage.split(';')[0].split(':')[1] || 'image/jpeg';

    const fullPrompt = `
      ${remaster ? 'High-end restoration: perfectly enhance sharpness, dynamic range, and clarity while preserving original textures.' : ''}
      ${stylePrompt}
      
      CRITICAL INSTRUCTION:
      1. This is a professional identity-preservation task. 
      2. The face of the subject (human or dog) MUST remain EXACTLY identical to the original image. 
      3. No beautification, no aging/de-aging, and no structural changes to the face. 
      4. Synthesize character clothing and environment around the original head/face.
      5. The output must be a high-fidelity cinematic image.
      6. Match the aspect ratio: ${aspectRatio}.
    `;

    return this.callWithRetry(async () => {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const response = await ai.models.generateContent({
        model: modelName,
        contents: {
          parts: [
            {
              inlineData: {
                data: imageData,
                mimeType: mimeType,
              },
            },
            {
              text: fullPrompt,
            },
          ],
        },
        config: {
          // @ts-ignore
          imageConfig: {
            aspectRatio: aspectRatio as any,
            imageSize: '1K'
          },
        },
      });

      let generatedImageUrl = '';
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            generatedImageUrl = `data:image/png;base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (!generatedImageUrl) {
        throw new Error('No image was returned. The safety filter or processing limit might have been triggered.');
      }

      return generatedImageUrl;
    });
  }
}
