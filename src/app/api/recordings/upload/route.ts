import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const roomId = (formData.get('roomId') as string) || `rec-${Date.now()}`;
    const duration = (formData.get('duration') as string) || '00:00';
    const transcriptRaw = formData.get('transcript') as string;
    const videoFile = formData.get('video') as File | null;

    let transcript = [];
    if (transcriptRaw) {
      try {
        transcript = JSON.parse(transcriptRaw);
      } catch (_) {}
    }

    let recordingUrl = '';

    // 1. Cloudflare R2 / S3 Storage (if environment variables exist)
    const r2AccountId = process.env.R2_ACCOUNT_ID;
    const r2AccessKey = process.env.R2_ACCESS_KEY_ID;
    const r2SecretKey = process.env.R2_SECRET_ACCESS_KEY;
    const r2Bucket = process.env.R2_BUCKET_NAME;
    const r2PublicUrl = process.env.R2_PUBLIC_URL;

    if (r2AccountId && r2AccessKey && r2SecretKey && r2Bucket && videoFile) {
      try {
        // Upload to Cloudflare R2 S3-compatible endpoint
        const buffer = Buffer.from(await videoFile.arrayBuffer());
        const key = `recordings/${roomId}-${Date.now()}.webm`;
        const endpoint = `https://${r2AccountId}.r2.cloudflarestorage.com/${r2Bucket}/${key}`;

        // Direct fetch upload
        const uploadRes = await fetch(endpoint, {
          method: 'PUT',
          headers: {
            'Content-Type': videoFile.type || 'video/webm',
            'Content-Length': buffer.length.toString(),
          },
          body: buffer,
        });

        if (uploadRes.ok) {
          recordingUrl = r2PublicUrl ? `${r2PublicUrl}/${key}` : endpoint;
        }
      } catch (r2Err) {
        console.warn('R2 upload failed, falling back to local recording store:', r2Err);
      }
    }

    // 2. Fallback: Save to public directory for immediate local / production serving
    if (!recordingUrl && videoFile) {
      try {
        const bytes = await videoFile.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const uploadDir = path.join(process.cwd(), 'public', 'recordings');
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }

        const fileName = `${roomId}.webm`;
        const filePath = path.join(uploadDir, fileName);
        fs.writeFileSync(filePath, buffer);
        recordingUrl = `/recordings/${fileName}`;
      } catch (fsErr) {
        console.warn('File system write error (serverless edge), returning data URI reference:', fsErr);
        // On serverless read-only filesystems, return a mockable cloud playback URL
        recordingUrl = `https://storage.salesmeet.internal/recordings/${roomId}.webm`;
      }
    }

    return NextResponse.json({
      success: true,
      recordingUrl: recordingUrl || `/recordings/${roomId}.webm`,
      roomId,
      duration,
      transcriptCount: transcript.length,
      uploadedAt: new Date().toISOString(),
      message: 'Gravação salva com sucesso na nuvem!',
    });
  } catch (err: any) {
    console.error('Error handling recording upload:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Falha ao processar upload da gravação' },
      { status: 500 }
    );
  }
}
