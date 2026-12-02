import { useEffect, useRef, useState } from "react";
import { COACH_STARTER_CHIPS, SENSITIVITY_OPTIONS } from "../data/safestartData";
import { SafeStartState } from "../types/safestart";
import { CompatibilityReport, formatSelectedProductNames } from "../utils/compatibility";

interface AICoachViewProps {
  state: SafeStartState;
  compatibility: CompatibilityReport;
  isSending: boolean;
  coachError: string | null;
  onSendMessage: (payload: {
    text: string;
    imageBase64?: string;
    imageMimeType?: string;
    imagePreviewUrl?: string;
  }) => void;
  onToggleHelpful: (msgId: string) => void;
  onSaveToNotes: (msgId: string, noteText: string) => void;
  onToggleDay14Reminder: () => void;
}

export function AICoachView({
  state,
  compatibility,
  isSending,
  coachError,
  onSendMessage,
  onToggleHelpful,
  onSaveToNotes,
  onToggleDay14Reminder,
}: AICoachViewProps) {
  const [inputText, setInputText] = useState("");
  const [attachedImage, setAttachedImage] = useState<{
    base64: string;
    mimeType: string;
    previewUrl: string;
    name: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const streamEndRef = useRef<HTMLDivElement | null>(null);

  const effectiveDay = state.demoDay ?? state.cycleDay;
  const sensitivityLabel =
    SENSITIVITY_OPTIONS.find((s) => s.id === state.sensitivity)?.label ??
    "Normal / Combo";
  const productNames = formatSelectedProductNames(state.selectedProducts);
  const totalPrivateLogs = state.logs.length;

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(112, textareaRef.current.scrollHeight)}px`;
    }
  }, [inputText]);

  useEffect(() => {
    if (isSending) {
      streamEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isSending, state.coachMessages.length]);

  const handleSubmit = () => {
    const trimmed = inputText.trim();
    if ((!trimmed && !attachedImage) || isSending) return;

    onSendMessage({
      text:
        trimmed ||
        "Please review this attached skin check photo against my current SafeStart routine.",
      imageBase64: attachedImage?.base64,
      imageMimeType: attachedImage?.mimeType,
      imagePreviewUrl: attachedImage?.previewUrl,
    });
    setInputText("");
    setAttachedImage(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1];
      if (base64) {
        setAttachedImage({
          base64,
          mimeType: file.type || "image/jpeg",
          previewUrl: result,
          name: file.name,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const insertStarterPrompt = (prompt: string) => {
    setInputText(prompt);
    textareaRef.current?.focus();
  };

  const insertIngredientTag = () => {
    setInputText((prev) => {
      const current = prev.trim();
      return current
        ? `${current} (4% AHA BHA Underarm Roll-On)`
        : "Is it okay to layer 4% AHA BHA Roll-On with ";
    });
    textareaRef.current?.focus();
  };

  return (
    <div className="flex flex-col w-full pb-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
        {/* Left Sidebar on Desktop / Top Context on Mobile */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
          {/* 1. Top Context Banner */}
          <section className="w-full rounded-xl bg-tertiary-fixed/35 p-3.5 shadow-sm transition-all duration-300">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-full bg-tertiary-container flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                <span className="material-symbols-outlined material-symbols-filled text-tertiary-fixed text-[16px]">
                  neurology
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 flex-wrap">
                  <span className="font-label-sm text-label-sm text-tertiary font-bold tracking-normal uppercase">
                    Active Context Linked
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-label-sm text-on-tertiary-fixed-variant font-medium">
                    <span className="material-symbols-outlined text-[11px]">
                      lock
                    </span>
                    <span>Local memory only</span>
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface mt-1 leading-relaxed">
                  Reading your skin profile &amp;{" "}
                  <span className="font-semibold text-primary tabular-nums">
                    {totalPrivateLogs} private logs
                  </span>
                  :{" "}
                  <span className="text-on-surface-variant">
                    {sensitivityLabel} · {productNames.join(" + ") || "No actives selected"}
                  </span>
                </p>
                {compatibility.hasLockout && (
                  <p className="mt-1.5 text-[11px] font-medium text-error">
                    Active Safety Guard: 48h Acid Pause ON
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* 2. Quick-Tap Starter Prompt Chips */}
          <section className="flex flex-col space-y-2">
            <div className="flex items-center justify-between px-0.5">
              <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                Suggested for your current phase
              </span>
              <span className="font-label-sm text-label-sm text-secondary font-medium tabular-nums">
                Day {effectiveDay} ramp-up
              </span>
            </div>
            <div className="flex lg:flex-col items-center lg:items-stretch gap-2 overflow-x-auto lg:overflow-visible no-scrollbar py-1 -mx-4 px-4 lg:mx-0 lg:px-0">
              {COACH_STARTER_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => insertStarterPrompt(chip.label)}
                  className="shrink-0 lg:shrink group min-h-[42px] px-3.5 py-2 rounded-full lg:rounded-xl bg-surface-container-lowest text-on-surface hover:bg-surface-container-high transition-all duration-200 shadow-sm active:scale-[0.98] flex items-center gap-2 text-left cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px] text-secondary shrink-0">
                    {chip.icon}
                  </span>
                  <span className="font-label-md text-label-md whitespace-nowrap lg:whitespace-normal">
                    {chip.label}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right Main Conversation Column */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          {/* 3. Interactive Conversation Stream */}
          <div className="flex flex-col space-y-4 pt-1">
            {state.coachMessages.map((msg) => {
              if (msg.role === "user") {
                return (
                  <div key={msg.id} className="flex justify-end pl-8">
                    <div className="rounded-2xl rounded-tr-sm bg-primary text-on-primary px-4 py-3 shadow-md max-w-[88%] space-y-2">
                      {msg.attachedImagePreview && (
                        <img
                          src={msg.attachedImagePreview}
                          alt="Attached skin check"
                          className="max-h-40 rounded-lg object-cover"
                        />
                      )}
                      {msg.text && (
                        <p className="font-body-md text-body-md leading-relaxed text-surface">
                          {msg.text}
                        </p>
                      )}
                      <span className="block text-right font-label-sm text-[10px] text-primary-fixed-dim/85">
                        {msg.timestampLabel}
                      </span>
                    </div>
                  </div>
                );
              }

              const reply = msg.reply;
              if (!reply) return null;

              const badgeClass =
                reply.badgeTone === "lockout"
                  ? "bg-error-container text-on-error-container"
                  : reply.badgeTone === "caution"
                    ? "bg-secondary-fixed text-on-secondary-fixed"
                    : "bg-tertiary-fixed text-on-tertiary-fixed";

              const badgeIcon =
                reply.badgeTone === "lockout"
                  ? "timer"
                  : reply.badgeTone === "caution"
                    ? "warning"
                    : "verified";

              return (
                <div key={msg.id} className="flex items-start gap-2.5 pr-2 sm:pr-4">
                  <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center shrink-0 shadow-sm mt-1">
                    <span className="material-symbols-outlined text-[18px]">
                      temp_preferences_custom
                    </span>
                  </div>

                  <div className="flex-1 bg-surface-container-lowest rounded-2xl rounded-tl-sm p-4 shadow-sm space-y-3">
                    {/* Card Header */}
                    <div className="flex items-center justify-between gap-2 pb-0.5 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <span className="font-label-lg text-label-lg text-primary font-semibold">
                          SafeStart AI
                        </span>
                        <span className="font-label-sm text-label-sm text-outline">
                          · Bodywise Protocol
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label-sm text-[11px] font-semibold ${badgeClass}`}
                      >
                        <span className="material-symbols-outlined text-[13px]">
                          {badgeIcon}
                        </span>
                        <span>{reply.badgeLabel}</span>
                      </span>
                    </div>

                    {/* Optional Lockout / Guidance Callout */}
                    {reply.calloutTitle && (
                      <div className="rounded-xl bg-surface-container p-3 space-y-1">
                        <div className="flex items-center gap-1.5 text-secondary">
                          <span className="material-symbols-outlined material-symbols-filled text-[18px]">
                            warning
                          </span>
                          <span className="font-label-md text-label-md font-bold text-on-surface">
                            {reply.calloutTitle}
                          </span>
                        </div>
                        {reply.calloutBody && (
                          <p className="font-body-sm text-body-sm text-on-surface-variant">
                            {reply.calloutBody}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Main Clinical Summary */}
                    <div className="space-y-1">
                      <span className="font-label-md text-label-md text-primary font-semibold uppercase tracking-wider">
                        Clinical Context
                      </span>
                      <p className="font-body-md text-body-md text-on-surface leading-relaxed">
                        {reply.summary}
                      </p>
                    </div>

                    {/* Optional Timeline Aid */}
                    {reply.timelineCard && (
                      <div className="rounded-xl bg-surface-container-low p-3.5 space-y-2">
                        <div className="flex items-center justify-between font-label-sm text-label-sm">
                          <span className="text-on-surface font-semibold">
                            {reply.timelineCard.title}
                          </span>
                          <span className="text-secondary font-bold">
                            {reply.timelineCard.phaseLabel}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden flex">
                          <div
                            className="h-full bg-secondary rounded-full"
                            style={{
                              width: `${reply.timelineCard.progressPercent}%`,
                            }}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div className="p-2 rounded-lg bg-surface-container-lowest">
                            <span className="block font-label-sm text-[10px] text-outline uppercase">
                              {reply.timelineCard.leftLabel}
                            </span>
                            <span className="font-label-md text-label-md text-on-surface font-medium">
                              {reply.timelineCard.leftValue}
                            </span>
                          </div>
                          <div className="p-2 rounded-lg bg-surface-container-lowest">
                            <span className="block font-label-sm text-[10px] text-outline uppercase">
                              {reply.timelineCard.rightLabel}
                            </span>
                            <span className="font-label-md text-label-md text-on-surface font-medium">
                              {reply.timelineCard.rightValue}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Actionable Steps */}
                    {reply.actionSteps.length > 0 && (
                      <div className="rounded-xl bg-surface-container-low p-3 space-y-2">
                        <span className="font-label-md text-label-md text-primary font-semibold flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px] text-on-tertiary-fixed-variant">
                            check_circle
                          </span>
                          <span>Recommended Barrier Routine:</span>
                        </span>
                        <ul className="space-y-1.5 font-body-sm text-body-sm text-on-surface-variant pl-1">
                          {reply.actionSteps.map((step, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-secondary font-bold">·</span>
                              <span className="text-on-surface">{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Next Step Tip */}
                    {reply.nextStepTip && (
                      <div className="rounded-lg p-2.5 bg-surface-container flex items-start gap-2">
                        <span className="material-symbols-outlined text-secondary text-[18px] shrink-0 mt-0.5">
                          tips_and_updates
                        </span>
                        <p className="font-body-sm text-body-sm text-on-surface leading-snug">
                          {reply.nextStepTip}
                        </p>
                      </div>
                    )}

                    {/* Action Feedback Footer */}
                    <div className="flex items-center justify-between gap-2 pt-1 font-label-sm text-[11px] text-outline flex-wrap">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onToggleHelpful(msg.id)}
                          className={`min-h-[36px] px-1.5 transition-colors flex items-center gap-1 active:scale-95 cursor-pointer ${
                            msg.helpful
                              ? "text-primary font-semibold"
                              : "hover:text-primary"
                          }`}
                        >
                          <span
                            className={`material-symbols-outlined text-[15px] ${
                              msg.helpful ? "material-symbols-filled" : ""
                            }`}
                          >
                            thumb_up
                          </span>
                          <span>{msg.helpful ? "Helpful ✓" : "Helpful"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onSaveToNotes(
                              msg.id,
                              reply.nextStepTip ||
                                reply.actionSteps[0] ||
                                reply.summary
                            )
                          }
                          className={`min-h-[36px] px-1.5 transition-colors flex items-center gap-1 active:scale-95 cursor-pointer ${
                            msg.savedToNotes
                              ? "text-primary font-semibold"
                              : "hover:text-primary"
                          }`}
                        >
                          <span
                            className={`material-symbols-outlined text-[15px] ${
                              msg.savedToNotes ? "material-symbols-filled" : ""
                            }`}
                          >
                            bookmark
                          </span>
                          <span>
                            {msg.savedToNotes ? "Saved ✓" : "Save to notes"}
                          </span>
                        </button>

                        {reply.timelineCard && (
                          <button
                            type="button"
                            onClick={onToggleDay14Reminder}
                            className={`min-h-[36px] px-1.5 transition-colors flex items-center gap-1 active:scale-95 cursor-pointer ${
                              state.day14ReminderEnabled
                                ? "text-secondary font-semibold"
                                : "hover:text-primary"
                            }`}
                          >
                            <span className="material-symbols-outlined text-[15px]">
                              add_alert
                            </span>
                            <span>
                              {state.day14ReminderEnabled
                                ? "Day 14 Check Set ✓"
                                : "Set Day 14 Check"}
                            </span>
                          </button>
                        )}
                      </div>
                      <span>{reply.referenceTag}</span>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Live Typing Indicator */}
            {isSending && (
              <div className="flex items-start gap-2.5 pr-4">
                <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center shrink-0 shadow-sm mt-1">
                  <span className="material-symbols-outlined text-[18px]">
                    temp_preferences_custom
                  </span>
                </div>
                <div className="bg-surface-container-lowest rounded-2xl rounded-tl-sm p-3.5 shadow-sm flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                  <span
                    className="w-2 h-2 rounded-full bg-secondary animate-pulse"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-secondary animate-pulse"
                    style={{ animationDelay: "300ms" }}
                  />
                  <span className="font-label-sm text-label-sm text-outline ml-1">
                    Consulting your {totalPrivateLogs} body logs...
                  </span>
                </div>
              </div>
            )}

            {/* API Error Banner (explicit, never faked) */}
            {coachError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-error-container text-on-error-container"
              >
                <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">
                  error
                </span>
                <div className="text-body-sm">
                  <strong className="font-semibold">
                    Could not reach SafeStart AI:
                  </strong>{" "}
                  {coachError}
                </div>
              </div>
            )}

            <div ref={streamEndRef} />
          </div>

          {/* 4. Chat Input Box & Actions */}
          <div className="sticky bottom-16 lg:bottom-2 pt-2 bg-gradient-to-t from-surface via-surface/95 to-transparent">
            <div className="bg-surface-container-lowest rounded-2xl p-2.5 shadow-md flex flex-col gap-2 border border-outline-variant/20">
              {attachedImage && (
                <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl bg-surface-container-low">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={attachedImage.previewUrl}
                      alt="Attachment preview"
                      className="w-9 h-9 rounded-lg object-cover shrink-0"
                    />
                    <span className="text-[12px] font-medium text-primary truncate">
                      {attachedImage.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachedImage(null)}
                    aria-label="Remove attached photo"
                    className="p-1 text-outline hover:text-error cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      close
                    </span>
                  </button>
                </div>
              )}

              <div className="flex items-end gap-2 px-1">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit();
                    }
                  }}
                  placeholder="Ask anything about your Be Bodywise body routine..."
                  className="w-full resize-none bg-transparent font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none max-h-28 py-1.5 px-1"
                />
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSending || (!inputText.trim() && !attachedImage)}
                  aria-label="Send query to SafeStart AI"
                  className="w-11 h-11 rounded-full bg-primary hover:bg-primary-container disabled:opacity-45 text-on-primary flex items-center justify-center shrink-0 shadow-md transition-all active:scale-90 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    arrow_upward
                  </span>
                </button>
              </div>

              <div className="flex items-center justify-between pt-1 px-1 text-on-surface-variant">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 min-h-[36px] rounded-full bg-surface-container hover:bg-surface-container-high transition-colors font-label-sm text-label-sm text-on-surface active:scale-95 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px] text-secondary">
                      add_photo_alternate
                    </span>
                    <span>Attach Log Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={insertIngredientTag}
                    className="inline-flex items-center gap-1 px-2.5 min-h-[36px] rounded-full bg-surface-container hover:bg-surface-container-high transition-colors font-label-sm text-label-sm text-on-surface active:scale-95 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px] text-on-tertiary-fixed-variant">
                      science
                    </span>
                    <span>+ AHA/BHA</span>
                  </button>
                </div>
                <span className="font-label-sm text-[11px] text-outline">
                  Private Context
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 py-2 px-2 text-center">
              <span className="material-symbols-outlined text-[14px] text-on-tertiary-fixed-variant">
                shield
              </span>
              <p className="font-label-sm text-[11px] text-on-surface-variant leading-tight">
                Stored privately on your device · Never transmitted to external ad trackers or shared.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
