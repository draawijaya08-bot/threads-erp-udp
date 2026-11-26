#!/usr/bin/env node

import { ThreadsMCPServer } from './server.js';
import { ThreadsClient } from './client/threads-client.js';
import { OAuthServer } from './auth/oauth-server.js';

async function main() {
  // Check for OAuth credentials first (new preferred method)
  const appId = process.env.THREADS_APP_ID;
  const appSecret = process.env.THREADS_APP_SECRET;

  // Fallback to manual token method
  const accessToken = process.env.THREADS_ACCESS_TOKEN;
  const userId = process.env.THREADS_USER_ID;

  try {
    let client: ThreadsClient;

    if (appId && appSecret) {
      // New OAuth flow - automatic authentication
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.error('🔐 Threads MCP Server - OAuth 2.0 Authentication');
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.error('');

      const oauthServer = new OAuthServer({
        appId,
        appSecret,
      });

      console.error('🔍 Checking for existing authentication...');
      const tokenManager = await oauthServer.getTokenManager();

      client = new ThreadsClient({
        accessToken: '', // Not used with tokenManager
        userId: tokenManager.getUserId(),
        tokenManager: tokenManager,
      });

      console.error('');
      console.error('✅ Authentication successful!');
      console.error(`👤 User ID: ${tokenManager.getUserId()}`);
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.error('');
    } else if (accessToken && userId) {
      // Legacy manual token method
      console.error('⚠️  Using manual token authentication (legacy method)');
      console.error('   Consider switching to OAuth with THREADS_APP_ID and THREADS_APP_SECRET');

      client = new ThreadsClient({
        accessToken,
        userId,
      });

      // Validate token on startup
      const isValid = await client.validateToken();
      if (!isValid) {
        console.error('❌ Error: Invalid access token or user ID');
        process.exit(1);
      }
      const server = new ThreadsMCPServer();
      server.setClient(client);
      console.error('🚀 Threads MCP Server starting...');
      await server.run();
      return;
    } else {
      console.error('ℹ️ Starting Threads MCP Server in Public-Read Mode (no Meta OAuth credentials set).');
      console.error('   Public URL & keyword discovery tools are active. Set THREADS_APP_ID + THREADS_APP_SECRET (or THREADS_ACCESS_TOKEN + THREADS_USER_ID) for authenticated API tools.');
      const server = new ThreadsMCPServer();
      await server.run();
      return;
    }

    const server = new ThreadsMCPServer();
    server.setClient(client);

    console.error('🚀 Threads MCP Server starting...');
    await server.run();
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('❌ Unhandled error:', error);
  process.exit(1);
});
