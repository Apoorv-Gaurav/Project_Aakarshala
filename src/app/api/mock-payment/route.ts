import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export async function POST(req: Request) {
  try {
    const { consultationId, success } = await req.json()

    if (!consultationId) {
      return NextResponse.json({ error: 'Missing consultation ID.' }, { status: 400 })
    }

    if (success) {
      const payload = await getPayload({ config: configPromise })
      
      const consultation = await payload.update({
        collection: 'consultations',
        id: consultationId,
        data: {
          status: 'paid_pending',
          paymentId: 'mock_txn_' + Math.random().toString(36).substring(7),
        },
      })
      return NextResponse.json({
        success: true,
        consultationId: consultation.id,
        paymentId: consultation.paymentId,
        status: consultation.status,
      })
    } else {
      return NextResponse.json({ success: false, error: 'Payment failed by user.' }, { status: 400 })
    }
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Could not save the test payment. Check the server logs.' }, { status: 500 })
  }
}
