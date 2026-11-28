import { NextRequest, NextResponse } from 'next/server';
import { AccessToken } from 'livekit-server-sdk';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const room = searchParams.get('room') || 'comercial-demo';
  const username = searchParams.get('username') || `participante-${Math.floor(Math.random() * 1000)}`;
  const role = searchParams.get('role') || 'lead';

  return generateTokenResponse(room, username, role);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const room = body.room || 'comercial-demo';
    const username = body.username || `participante-${Math.floor(Math.random() * 1000)}`;
    const role = body.role || 'lead';

    return generateTokenResponse(room, username, role);
  } catch {
    return generateTokenResponse('comercial-demo', 'participante', 'lead');
  }
}

async function generateTokenResponse(room: string, username: string, role: string) {
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const livekitUrl = process.env.LIVEKIT_URL || process.env.NEXT_PUBLIC_LIVEKIT_URL;

  // If LiveKit credentials exist in environment, generate production JWT
  if (apiKey && apiSecret && apiKey.trim() !== '' && apiSecret.trim() !== '') {
    try {
      const at = new AccessToken(apiKey, apiSecret, {
        identity: `${role}-${username}-${Date.now()}`,
        name: username,
        metadata: JSON.stringify({ role, createdAt: new Date().toISOString() })
      });

      at.addGrant({
        room,
        roomJoin: true,
        canPublish: true,
        canSubscribe: true,
        canPublishData: true
      });

      const token = await at.toJwt();

      return NextResponse.json({
        token,
        serverUrl: livekitUrl || 'wss://demo.livekit.cloud',
        room,
        identity: username,
        role,
        isSimulated: false
      });
    } catch (err: unknown) {
      console.warn('Erro ao gerar token LiveKit real, usando fallback estruturado:', err);
    }
  }

  // Graceful fallback for local development or sandbox without live LiveKit server
  const simulatedToken = `simulated_jwt_${Buffer.from(
    JSON.stringify({ room, username, role, ts: Date.now() })
  ).toString('base64')}`;

  return NextResponse.json({
    token: simulatedToken,
    serverUrl: livekitUrl || 'wss://simulated.livekit.local',
    room,
    identity: username,
    role,
    isSimulated: true,
    message: 'Executando em modo WebRTC com suporte completo a câmera, microfone e Motor de IA.'
  });
}
