"use client";

import Link from "next/link";
import type { DemoPaymentResponse, PaymentUiState } from "@/types/payment";

interface PaymentResultProps {
  uiState: PaymentUiState;
  response: DemoPaymentResponse | null;
  errorMessage: string | null;
  reviewUrl: string;
  onRetry: () => void;
}

export function PaymentResult({
  uiState,
  response,
  errorMessage,
  reviewUrl,
  onRetry,
}: PaymentResultProps) {
  if (uiState === "PROCESSING") {
    return (
      <div className="portal-card overflow-hidden border-[#213d77]">
        <div className="bg-[#213d77] px-5 py-3 text-white">
          <h2 className="m-0 text-[15px] font-bold uppercase tracking-wide">
            Processing Simulated Payment…
          </h2>
        </div>
        <div className="p-8 text-center">
          <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-[#d5dbe5] border-t-[#fb792b]" />
          <p className="m-0 text-[13px] font-bold text-[#213d77]">
            Authoritatively validating booking details & fare on the server…
          </p>
          <p className="m-0 mt-1 text-[12px] text-[#5a6577]">
            Please do not click Back or refresh. This is a simulated request.
          </p>
        </div>
      </div>
    );
  }

  if (uiState === "SUCCESS" && response?.bookingRef) {
    const confirmUrl = `/booking/confirmation?ref=${encodeURIComponent(
      response.bookingRef
    )}`;
    return (
      <div className="portal-card overflow-hidden border-[#1b6e3c]">
        <div className="bg-[#1b6e3c] px-5 py-3 text-white">
          <h2 className="m-0 text-[15px] font-bold uppercase tracking-wide">
            Simulated Payment Successful
          </h2>
        </div>
        <div className="bg-[#eef8f2] p-6 text-[13px] text-[#14532d]">
          <p className="m-0 mb-3 font-semibold">{response.message}</p>
          <div className="mb-4 grid grid-cols-3 gap-3 rounded-[3px] border border-[#1b6e3c]/30 bg-white p-3 text-[12px]">
            <div>
              <div className="text-[10px] font-bold uppercase text-[#5a6577]">
                Booking Ref
              </div>
              <div className="font-mono font-bold text-[#213d77]">
                {response.bookingRef}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase text-[#5a6577]">
                Fictional PNR
              </div>
              <div className="font-mono font-bold text-[#213d77]">
                {response.pnr}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase text-[#5a6577]">
                Transaction Ref
              </div>
              <div className="font-mono font-bold text-[#213d77]">
                {response.transactionRef}
              </div>
            </div>
          </div>
          <Link
            href={confirmUrl}
            className="portal-btn-primary h-[38px] px-6 text-[12px] uppercase tracking-wide"
          >
            View Booking Confirmation →
          </Link>
        </div>
      </div>
    );
  }

  if (uiState === "FAILED") {
    return (
      <div role="alert" className="portal-card overflow-hidden border-[#b91c1c]">
        <div className="bg-[#991b1b] px-5 py-3 text-white">
          <h2 className="m-0 text-[15px] font-bold uppercase tracking-wide">
            Simulated Payment Failed
          </h2>
        </div>
        <div className="bg-[#fef2f2] p-6 text-[13px] text-[#7f1d1d]">
          <p className="m-0 mb-2 font-semibold">
            {errorMessage ?? response?.message ?? "Payment attempt failed."}
          </p>
          {response?.transactionRef && (
            <p className="m-0 mb-4 font-mono text-[12px]">
              Failure Reference: <strong>{response.transactionRef}</strong>
            </p>
          )}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onRetry}
              className="portal-btn-primary h-[36px] cursor-pointer px-5 text-[12px] uppercase tracking-wide"
            >
              Retry Payment
            </button>
            <Link
              href={reviewUrl}
              className="portal-btn-outline h-[36px] px-4 text-[12px]"
            >
              ← Return to Review
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (uiState === "CANCELLED") {
    return (
      <div className="portal-card overflow-hidden border-[#d97706]">
        <div className="bg-[#b45309] px-5 py-3 text-white">
          <h2 className="m-0 text-[15px] font-bold uppercase tracking-wide">
            Simulated Payment Cancelled
          </h2>
        </div>
        <div className="bg-[#fffbeb] p-6 text-[13px] text-[#78350f]">
          <p className="m-0 mb-2 font-semibold">
            {response?.message ??
              "Transaction was cancelled. No booking was confirmed."}
          </p>
          {response?.transactionRef && (
            <p className="m-0 mb-4 font-mono text-[12px]">
              Attempt Reference: <strong>{response.transactionRef}</strong>
            </p>
          )}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onRetry}
              className="portal-btn-primary h-[36px] cursor-pointer px-5 text-[12px] uppercase tracking-wide"
            >
              Retry Payment
            </button>
            <Link
              href={reviewUrl}
              className="portal-btn-outline h-[36px] px-4 text-[12px]"
            >
              ← Return to Review
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
