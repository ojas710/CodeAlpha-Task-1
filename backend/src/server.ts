console.log("SERVER FILE LOADED");
import { createApp } from './app';
import { connectDB } from './config/db';
import { env } from './config/env';
import { ensureSystemUser } from './utils/systemUser';

async function bootstrap(): Promise<void> {
  try {
    await connectDB();
    console.log("✅ DB Connected");

    await ensureSystemUser();
    console.log("✅ System User Ready");

    const app = createApp();
    console.log("✅ Express App Created");

    const server = app.listen(env.port, () => {
  console.log(`✅ Server running on ${env.port}`);
});

server.on("error", (err) => {
  console.error("SERVER ERROR:");
  console.error(err);
});

  } catch (err) {
    console.error("BOOTSTRAP ERROR:");
    console.error(err);
  }
}

bootstrap();