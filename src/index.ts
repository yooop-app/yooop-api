import app from './app';
import { connectToDatabase } from './lib/mongodb';

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await connectToDatabase();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start yooop-api server:', err);
    process.exit(1);
  }
}

startServer().then(() => {
  console.log('✅ Yooop-api started successfully');
});
