import { useEffect, useRef } from "react";
import Image from "next/image";
import type {
    AssistantMessage,
    RecommendationContext,
} from "@/lib/Modules/Assistant/types";

type AssistantLabels = {
    assistant: string;
    you: string;
    backToMain: string;
    placeholder: string;
    send: string;
    directions: string;
    freeAskHint: string;
    needSomethingElse?: string;
    contactReceptionLink?: string;
};

export default function AssistantChat({
    labels,
    messages,
    chatInput,
    recommendationContext,
    isDark,
    cardBg,
    backgroundImage,
    assistantMarkLogo,
    onContactReception,
    setChatInput,
    handleSend,
    renderTextWithLinks,
}: {
    labels: AssistantLabels;
    messages: AssistantMessage[];
    chatInput: string;
    recommendationContext: RecommendationContext;
    isDark: boolean;
    cardBg: string;
    backgroundImage?: string;
    assistantMarkLogo?: string;
    onContactReception?: () => void;
    setChatInput: (value: string) => void;
    handleSend: (customMessage?: string, displayMessage?: string) => void;
    renderTextWithLinks: (text: string) => React.ReactNode;
}) {
    const messagesRef = useRef<HTMLDivElement>(null);
    const assistantBubbleClass = isDark
        ? "max-w-[95%] self-start bg-[#30324f] text-violet-50 sm:max-w-[72%]"
        : "max-w-[95%] self-start bg-[#f1edff] text-[#10183f] shadow-sm sm:max-w-[72%]";
    const actionButtonClass = isDark
        ? "border-violet-300/25 bg-white/6 text-violet-50 shadow-sm hover:border-violet-300/45 hover:bg-violet-400/12"
        : "border-violet-200/80 bg-white/85 text-violet-950 shadow-sm hover:border-violet-300 hover:bg-violet-50";
    const backButtonClass = isDark
        ? "border-violet-400 bg-transparent text-violet-200 hover:bg-violet-500/10"
        : "border-violet-400 bg-white text-violet-700 shadow-sm hover:bg-violet-50";
    const hintTextClass = isDark ? "text-violet-100/65" : "text-slate-500";
    const userAvatarClass = isDark
        ? "border-violet-300/25 bg-violet-700 text-white"
        : "border-violet-200 bg-violet-100 text-violet-800";

    useEffect(() => {
        const element = messagesRef.current;
        if (!element) return;

        if (messages.length <= 1) {
            element.scrollTo({ top: 0 });
            return;
        }

        element.scrollTo({
            top: element.scrollHeight,
            behavior: "smooth",
        });
    }, [messages]);

    return (
        <section className={`relative overflow-hidden rounded-[1.45rem] p-3 shadow-xl sm:rounded-[2rem] sm:p-4 ${cardBg}`}>
            {backgroundImage ? (
                <>
                    <Image
                        src={backgroundImage}
                        alt=""
                        fill
                        sizes="(max-width: 768px) 100vw, 768px"
                        className={`object-cover ${isDark ? "opacity-12" : "opacity-18"}`}
                    />
                    <div
                        className={`absolute inset-0 ${
                            isDark ? "bg-[#24263d]/78" : "bg-white/80"
                        }`}
                    />
                    <div
                        className={`absolute right-8 top-16 hidden h-56 w-56 rounded-full ${
                            isDark ? "bg-violet-300/5" : "bg-violet-200/25"
                        } blur-3xl sm:block`}
                    />
                </>
            ) : null}

            <div className="relative z-10">
            <h2 className="mb-3 text-sm font-bold text-violet-500">
                {labels.assistant}
            </h2>

            <div
                ref={messagesRef}
                className="mb-3 flex max-h-[360px] min-h-[120px] flex-col gap-2.5 overflow-y-auto pr-1 sm:mb-4 sm:gap-3"
            >
                {messages.map((message, index) => {
                    const isAssistantMessage = message.role === "assistant";
                    const showAssistantMark =
                        isAssistantMessage &&
                        index === 0 &&
                        Boolean(assistantMarkLogo);
                    const showSideAssistantMark =
                        isAssistantMessage &&
                        message.text !== "__typing__" &&
                        Boolean(assistantMarkLogo);
                    const initialMessageParts = showAssistantMark
                        ? message.text.split(/\n\n+/)
                        : [];
                    const initialMessageTitle = initialMessageParts[0] ?? "";
                    const initialMessageBody = initialMessageParts
                        .slice(1)
                        .join("\n\n");

                    return (
                    <div
                        key={index}
                        className={`flex w-full items-end gap-2 ${
                            isAssistantMessage ? "justify-start" : "justify-end"
                        }`}
                    >
                        {showSideAssistantMark && assistantMarkLogo ? (
                            <div
                                className={`mt-1 h-8 w-8 shrink-0 overflow-hidden rounded-full border p-1 ${
                                    isDark
                                        ? "border-violet-300/20 bg-[#30324f]"
                                        : "border-violet-200 bg-white"
                                }`}
                            >
                                <Image
                                    src={assistantMarkLogo}
                                    alt=""
                                    width={32}
                                    height={32}
                                    className="h-full w-full object-contain"
                                />
                            </div>
                        ) : null}

                    <div
                        className={`rounded-[1.25rem] px-3 py-2.5 text-sm leading-6 sm:rounded-3xl sm:px-4 sm:py-3 ${message.role === "user"
                                ? "max-w-[75%] self-end bg-violet-700 text-white"
                                : assistantBubbleClass
                            }`}
                    >
                        {message.text === "__typing__" ? (
                            <>
                                <div className="mb-1 flex items-center gap-2">
                                    <p className="text-xs font-bold uppercase opacity-70">
                                        {message.role === "user" ? labels.you : labels.assistant}
                                    </p>
                                </div>

                                <div className="flex gap-1 py-2">
                                    <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400" />
                                    <span
                                        className="h-2 w-2 animate-bounce rounded-full bg-violet-400"
                                        style={{ animationDelay: "0.15s" }}
                                    />
                                    <span
                                        className="h-2 w-2 animate-bounce rounded-full bg-violet-400"
                                        style={{ animationDelay: "0.3s" }}
                                    />
                                </div>
                            </>
                        ) : showAssistantMark && assistantMarkLogo ? (
                            <div>
                                <p className="text-lg font-bold leading-snug">
                                    {initialMessageTitle}
                                </p>

                                <div className="min-w-0">
                                    {initialMessageBody ? (
                                        <div className="mt-3 whitespace-pre-wrap">
                                            {renderTextWithLinks(initialMessageBody)}
                                        </div>
                                    ) : null}

                                    {onContactReception ? (
                                        <p className="mt-3">
                                            {labels.needSomethingElse ?? "Need something else?"}{" "}
                                            <button
                                                type="button"
                                                onClick={onContactReception}
                                                className="font-semibold text-violet-400 underline underline-offset-4 hover:text-violet-300"
                                            >
                                                {labels.contactReceptionLink ?? "contact reception"}
                                            </button>
                                            .
                                        </p>
                                    ) : null}
                                </div>

                                {message.actions && message.actions.length > 0 && (
                                    <div className="mt-4 grid gap-2">
                                        {message.actions.map((action) => (
                                            <button
                                                key={action.value}
                                                onClick={() => handleSend(action.value, action.label)}
                                                className={`w-full rounded-full border px-4 py-2.5 text-center text-sm font-semibold transition hover:-translate-y-0.5 ${actionButtonClass}`}
                                            >
                                                {action.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <>
                                <div className="mb-1 flex items-center gap-2">
                                    <p className="text-xs font-bold uppercase opacity-70">
                                        {message.role === "user" ? labels.you : labels.assistant}
                                    </p>
                                </div>

                                <div className="whitespace-pre-wrap">
                                    {renderTextWithLinks(message.text)}
                                </div>

                                {message.actions && message.actions.length > 0 && (
                                    <div className="mt-3 grid gap-2">
                                        {message.actions.map((action) => (
                                            <button
                                                key={action.value}
                                                onClick={() => handleSend(action.value, action.label)}
                                                className={`w-full rounded-full border px-3 py-2 text-center text-sm font-semibold leading-tight transition hover:-translate-y-0.5 sm:px-4 sm:py-2.5 ${actionButtonClass}`}
                                            >
                                                {action.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                        {!isAssistantMessage && message.text !== "__typing__" ? (
                            <div
                                className={`mb-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-black uppercase shadow-sm ${userAvatarClass}`}
                                aria-hidden="true"
                            >
                                {labels.you.slice(0, 1)}
                            </div>
                        ) : null}
                    </div>
                    );
                })}
            </div>

            {recommendationContext !== null && (
                <div className="mb-3 flex justify-center">
                    <button
                        type="button"
                        onClick={() => {
                            setChatInput("");
                            handleSend("back", labels.backToMain);
                        }}
                        className={`relative z-20 rounded-full border px-4 py-2 text-center text-sm font-bold leading-tight sm:px-5 ${backButtonClass}`}
                    >
                        {labels.backToMain}
                    </button>
                </div>
            )}

            <div className="flex gap-2">
                <input
                    value={chatInput}
                    onChange={(event) => setChatInput(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === "Enter") handleSend();
                    }}
                    placeholder={labels.placeholder}
                    className="min-w-0 flex-1 rounded-[1.1rem] border border-violet-100 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none sm:rounded-2xl sm:px-4 sm:py-3"
                />

                <button
                    onClick={() => handleSend()}
                    className="rounded-[1.1rem] bg-violet-700 px-4 py-2.5 text-sm font-bold text-white sm:rounded-2xl sm:px-5 sm:py-3"
                >
                    {labels.send}
                </button>
            </div>

            <p className={`mt-3 text-center text-xs leading-5 ${hintTextClass}`}>
                {labels.freeAskHint}
            </p>
            </div>
        </section>
    );
}
