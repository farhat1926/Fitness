
import { Context } from "koa";
import { analyzeImage } from "../services/gemini";

export default {
  async analyze(ctx: Context) {
    const uploadedFile = ctx.request.files?.image as any;

    if (!uploadedFile) {
      return ctx.badRequest("Image file is required");
    }

    // Mendukung filepath maupun path, tergantung middleware upload.
    const filePath = uploadedFile.filepath ?? uploadedFile.path;
    const mimeType = uploadedFile.mimetype;

    if (!filePath) {
      return ctx.badRequest("Image file path not found");
    }

    try {
      const result = await analyzeImage(filePath, mimeType);

      return ctx.send({
        success: true,
        result,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "An unexpected error occurred";

      strapi.log.error(`Image analysis failed: ${message}`);

      return ctx.internalServerError("Error analyzing image", {
        error: message,
      });
    }
  },
};
