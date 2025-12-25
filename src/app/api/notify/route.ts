import { NextResponse } from 'next/server';
import webpush from 'web-push';
import prisma from '@/lib/prisma';

// Configure VAPID
webpush.setVapidDetails(
    'mailto:admin@pushnitro.com', // Replace with your email or domain email
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!
);

export async function POST(req: Request) {
    try {
        const { title, message, icon, link } = await req.json();

        if (!title || !message) {
            return NextResponse.json({ error: 'Title and Message are required' }, { status: 400 });
        }

        // Save campaign to DB
        const campaign = await prisma.campaign.create({
            data: {
                title,
                message,
                icon,
                link,
                status: 'SENDING',
            },
        });

        // Fetch all subscribers
        const subscribers = await prisma.subscriber.findMany();
        let sentCount = 0;

        const pushPromises = subscribers.map(async (sub) => {
            const pushSubscription = {
                endpoint: sub.endpoint,
                keys: {
                    p256dh: sub.p256dh,
                    auth: sub.auth,
                },
            };

            const payload = JSON.stringify({
                title,
                message,
                icon: icon || '/favicon.ico',
                link: link || '/',
            });

            try {
                await webpush.sendNotification(pushSubscription, payload);
                sentCount++;
            } catch (error: any) {
                if (error.statusCode === 404 || error.statusCode === 410) {
                    // Subscription has expired or is no longer valid
                    console.log('Expired subscription found. Removing:', sub.endpoint);
                    await prisma.subscriber.delete({ where: { endpoint: sub.endpoint } });
                } else {
                    console.error('Push notification error for:', sub.endpoint, error);
                }
            }
        });

        await Promise.all(pushPromises);

        // Update campaign status
        await prisma.campaign.update({
            where: { id: campaign.id },
            data: {
                status: 'SENT',
                sentCount,
            },
        });

        return NextResponse.json({ success: true, sentCount });
    } catch (error: any) {
        console.error('Notification error:', error);
        return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
    }
}
