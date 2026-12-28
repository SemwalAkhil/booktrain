"use client";

import { PAYMENT_METHODS } from "@/services/paymentService";
import type {
  PaymentMethodCategory,
  PaymentSimulationOutcome,
} from "@/types/payment";

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethodCategory;
  selectedSubOption: string;
  disabled: boolean;
  onSelectMethod: (method: PaymentMethodCategory) => void;
  onSelectSubOption: (subOption: string) => void;
  onSimulate: (outcome: PaymentSimulationOutcome) => void;
}

function SimulatedQrCode() {
  // Deterministic decorative SVG pattern representing a NON-SCANNABLE demo QR block.
  const cells = [
    [0, 0], [1, 0], [2, 0], [4, 0], [6, 0], [7, 0], [8, 0],
    [0, 1], [2, 1], [5, 1], [6, 1], [8, 1],
    [0, 2], [1, 2], [2, 2], [4, 2], [6, 2], [7, 2], [8, 2],
    [3, 3], [5, 3], [7, 3],
    [1, 4], [2, 4], [4, 4], [5, 4], [8, 4],
    [0, 5], [3, 5], [6, 5],
    [0, 6], [1, 6], [2, 6], [4, 6], [6, 6], [8, 6],
    [0, 7], [2, 7], [5, 7], [7, 7],
    [0, 8], [1, 8], [2, 8], [3, 8], [5, 8], [8, 8],
  ];

  return (
    <div className="inline-flex flex-col items-center rounded-[3px] border border-[#b8c2d3] bg-white p-3">
      <svg
        width="108"
        height="108"
        viewBox="0 0 9 9"
        shapeRendering="crispEdges"
        aria-label="Simulated non-scannable QR illustration"
      >
        <rect width="9" height="9" fill="#ffffff" />
        {cells.map(([x, y]) => (
          <rect
            key={`${x}-${y}`}
            x={x + 0.1}
            y={y + 0.1}
            width="0.8"
            height="0.8"
            fill="#213d77"
          />
        ))}
      </svg>
      <span className="mt-1.5 text-[9px] font-extrabold uppercase tracking-wider text-[#991b1b]">
        Simulated QR — Do Not Scan
      </span>
    </div>
  );
}

export function PaymentMethodSelector({
  selectedMethod,
  selectedSubOption,
  disabled,
  onSelectMethod,
  onSelectSubOption,
  onSimulate,
}: PaymentMethodSelectorProps) {
  const activeMeta =
    PAYMENT_METHODS.find((m) => m.code === selectedMethod) ?? PAYMENT_METHODS[0];

  return (
    <div className="portal-card overflow-hidden border-[#b8c2d3]">
      <div className="flex items-center justify-between bg-[#213d77] px-4 py-2.5 text-white">
        <h1 className="m-0 text-[14px] font-bold uppercase tracking-wide">
          Payment Methods (Simulated Gateway)
        </h1>
        <span className="rounded-[2px] bg-[#fb792b] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
          Zero Real Charges
        </span>
      </div>

      <div className="grid grid-cols-[210px_1fr] min-h-[360px]">
        {/* Left vertical category tabs */}
        <nav
          aria-label="Payment method categories"
          className="border-r border-[#d5dbe5] bg-[#f7f8fb]"
        >
          {PAYMENT_METHODS.map((method) => {
            const isActive = method.code === selectedMethod;
            return (
              <button
                key={method.code}
                type="button"
                disabled={disabled}
                onClick={() => onSelectMethod(method.code)}
                aria-pressed={isActive}
                className={`flex w-full cursor-pointer items-center justify-between border-0 border-b border-[#e5e9f0] px-4 py-3.5 text-left text-[12px] font-bold transition-colors ${
                  isActive
                    ? "border-l-4 border-l-[#fb792b] bg-white text-[#213d77]"
                    : "bg-[#f7f8fb] text-[#374151] hover:bg-[#eef3fb]"
                }`}
              >
                <span>{method.label}</span>
                {isActive && (
                  <span aria-hidden="true" className="text-[#fb792b]">
                    ›
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right active method panel */}
        <div className="flex flex-col justify-between bg-white p-5">
          <div>
            <h2 className="m-0 text-[15px] font-bold text-[#213d77]">
              {activeMeta.label}
            </h2>
            <p className="m-0 mt-1 text-[12px] text-[#5a6577]">
              {activeMeta.description}
            </p>

            {/* UPI */}
            {selectedMethod === "UPI" && (
              <div className="mt-4 flex items-center gap-6 rounded-[3px] border border-[#d5dbe5] bg-[#f9fafc] p-4">
                <SimulatedQrCode />
                <div className="space-y-2 text-[12px]">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#5a6577]">
                      Fictional Demo UPI Handle
                    </div>
                    <div className="mt-0.5 rounded-[2px] border border-[#b8c2d3] bg-white px-3 py-1.5 font-mono text-[13px] font-bold text-[#213d77]">
                      demo.railbook@upi
                    </div>
                  </div>
                  <p className="m-0 max-w-[320px] text-[11px] font-medium text-[#5a6577]">
                    No real UPI app or real UPI ID is used. Choose a simulation
                    outcome below to complete this demo step.
                  </p>
                </div>
              </div>
            )}

            {/* Cards */}
            {selectedMethod === "CARDS" && (
              <div className="mt-4 space-y-4">
                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-[#5a6577]">
                    Select Fictional Card Network
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeMeta.options.map((opt) => {
                      const active = selectedSubOption === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={disabled}
                          onClick={() => onSelectSubOption(opt)}
                          aria-pressed={active}
                          className={`cursor-pointer rounded-[3px] border px-3.5 py-2 text-[12px] font-bold ${
                            active
                              ? "border-[#213d77] bg-[#eef3fb] text-[#213d77]"
                              : "border-[#d5dbe5] bg-white text-[#374151] hover:border-[#213d77]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Fictional card illustration — ZERO real inputs */}
                <div className="w-[340px] rounded-[6px] bg-[linear-gradient(135deg,#213d77_0%,#2c215d_100%)] p-4 text-white shadow-sm">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
                    <span>{selectedSubOption}</span>
                    <span className="rounded-[2px] bg-[#fb792b] px-1.5 py-0.5 text-[9px]">
                      DEMO ONLY
                    </span>
                  </div>
                  <div className="mt-5 font-mono text-[16px] tracking-[0.18em]">
                    XXXX XXXX XXXX 0000
                  </div>
                  <div className="mt-4 flex items-center justify-between text-[10px] uppercase tracking-wider text-white/80">
                    <span>DEMO CARDHOLDER</span>
                    <span>EXP XX/XX</span>
                  </div>
                </div>
                <p className="m-0 text-[11px] font-semibold text-[#7c3508]">
                  For your safety, this demo does NOT collect real card numbers,
                  CVVs, expiry dates, or OTPs.
                </p>
              </div>
            )}

            {/* Net Banking */}
            {selectedMethod === "NET_BANKING" && (
              <div className="mt-4">
                <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#5a6577]">
                  Select Fictional Bank
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {activeMeta.options.map((bank) => {
                    const active = selectedSubOption === bank;
                    return (
                      <button
                        key={bank}
                        type="button"
                        disabled={disabled}
                        onClick={() => onSelectSubOption(bank)}
                        aria-pressed={active}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-[3px] border px-3.5 py-2.5 text-left text-[12px] font-bold ${
                          active
                            ? "border-[#213d77] bg-[#eef3fb] text-[#213d77]"
                            : "border-[#d5dbe5] bg-white text-[#374151] hover:border-[#213d77]"
                        }`}
                      >
                        <span
                          className={`inline-block h-3 w-3 rounded-full border ${
                            active
                              ? "border-[#213d77] bg-[#213d77]"
                              : "border-[#94a3b8] bg-white"
                          }`}
                        />
                        <span>{bank}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Wallets */}
            {selectedMethod === "WALLETS" && (
              <div className="mt-4">
                <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#5a6577]">
                  Select Fictional Wallet
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {activeMeta.options.map((wallet) => {
                    const active = selectedSubOption === wallet;
                    return (
                      <button
                        key={wallet}
                        type="button"
                        disabled={disabled}
                        onClick={() => onSelectSubOption(wallet)}
                        aria-pressed={active}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-[3px] border px-3.5 py-2.5 text-left text-[12px] font-bold ${
                          active
                            ? "border-[#213d77] bg-[#eef3fb] text-[#213d77]"
                            : "border-[#d5dbe5] bg-white text-[#374151] hover:border-[#213d77]"
                        }`}
                      >
                        <span
                          className={`inline-block h-3 w-3 rounded-full border ${
                            active
                              ? "border-[#213d77] bg-[#213d77]"
                              : "border-[#94a3b8] bg-white"
                          }`}
                        />
                        <span>{wallet}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Simulation action triggers */}
          <div className="mt-6 border-t border-[#e5e9f0] pt-4">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#5a6577]">
              Choose Simulated Transaction Outcome
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={disabled}
                onClick={() => onSimulate("SUCCESS")}
                className="portal-btn-primary h-[38px] cursor-pointer px-6 text-[12px] font-bold uppercase tracking-wide"
              >
                Simulate Success
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onSimulate("FAILED")}
                className="h-[38px] cursor-pointer rounded-[3px] border border-[#b91c1c] bg-white px-5 text-[12px] font-bold uppercase tracking-wide text-[#b91c1c] hover:bg-[#fef2f2]"
              >
                Simulate Failure
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onSimulate("CANCELLED")}
                className="portal-btn-outline h-[38px] cursor-pointer px-5 text-[12px] uppercase tracking-wide"
              >
                Cancel Transaction
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
