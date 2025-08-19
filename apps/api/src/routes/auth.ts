import { FastifyInstance } from 'fastify';
import { env } from '../config';

// Minimal session cookie setter for Cognito Hosted UI callback.
// In production, validate state, verify ID token, and create user/merchant records.
export async function registerAuthRoutes(app: FastifyInstance) {
  app.get('/auth/login', async (req, reply) => {
    if (env.AUTH_PROVIDER === 'cognito') {
      // Redirect to Cognito Hosted UI (placeholder; values come from env/SSM)
      const cognitoDomain = process.env.COGNITO_DOMAIN;
      const clientId = process.env.COGNITO_CLIENT_ID;
      const redirectUri = encodeURIComponent(`${env.PUBLIC_BASE_URL}/auth/callback`);
      const url = `${cognitoDomain}/login?client_id=${clientId}&response_type=code&scope=openid+email+profile&redirect_uri=${redirectUri}`;
      return reply.redirect(url);
    }
    // Clerk handled on frontend SDK; fallback
    return reply.redirect('/');
  });

  app.get('/auth/callback', async (req, reply) => {
    // TODO: Exchange code for tokens with Cognito and verify.
    // For now, set a stub session identifying a test merchant.
    const merchantId = (req.query as any).merchantId ?? '00000000-0000-0000-0000-000000000000';
    reply.setCookie('sid', merchantId, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: true,
      maxAge: 60 * 60 * 24 * 30,
    });
    return reply.redirect('/app');
  });
}

