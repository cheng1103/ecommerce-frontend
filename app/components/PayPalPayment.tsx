'use client';

import React from 'react';
import { PayPalButtons, usePayPalScriptReducer } from '@paypal/react-paypal-js';
import { toast } from 'react-toastify';

interface PayPalPaymentProps {
  amount: string;
  currency?: string;
  onSuccess: (details: any) => void;
  onError?: (error: any) => void;
  onCancel?: () => void;
}

export default function PayPalPayment({
  amount,
  currency = 'MYR',
  onSuccess,
  onError,
  onCancel
}: PayPalPaymentProps) {
  const [{ isPending, isResolved, isRejected }] = usePayPalScriptReducer();

  if (isPending) {
    return (
      <div className="flex justify-center items-center p-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        <span className="ml-2">Loading PayPal...</span>
      </div>
    );
  }

  if (isRejected) {
    return (
      <div className="text-center p-4">
        <p className="text-red-600">Error loading PayPal. Please try again later.</p>
      </div>
    );
  }

  if (isResolved) {
    return (
      <div className="w-full">
        <PayPalButtons
          style={{
            layout: 'vertical',
            color: 'blue',
            shape: 'rect',
            label: 'paypal'
          }}
          createOrder={(data, actions) => {
            return actions.order.create({
              intent: 'CAPTURE',
              purchase_units: [
                {
                  amount: {
                    value: amount,
                    currency_code: currency
                  }
                }
              ]
            });
          }}
          onApprove={async (data, actions) => {
            if (actions.order) {
              try {
                const details = await actions.order.capture();
                toast.success('Payment successful!');
                onSuccess(details);
              } catch (error) {
                console.error('Error capturing PayPal order:', error);
                toast.error('Payment failed. Please try again.');
                if (onError) onError(error);
              }
            }
          }}
          onError={(error) => {
            console.error('PayPal error:', error);
            toast.error('Payment error occurred.');
            if (onError) onError(error);
          }}
          onCancel={() => {
            toast.info('Payment cancelled.');
            if (onCancel) onCancel();
          }}
        />
      </div>
    );
  }

  return null;
} 