import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import clsx from "clsx";
import { highlight } from "../../lib/highlight";
import { Reveal } from "../Reveal";
import { Section } from "../Section";

/**
 * Interactive Clean Architecture walkthrough: pick a scenario (REST, WebSocket
 * or a streaming AI assistant), press Run, and watch a request travel through
 * the layers. Click any node to read its code.
 */

type NodeId = "ui" | "bloc" | "usecase" | "repo" | "source" | "api";
type Scenario = "rest" | "socket" | "ai";

const NODES: { id: NodeId; name: string; layer: string }[] = [
  { id: "ui", name: "Widget", layer: "presentation" },
  { id: "bloc", name: "BLoC", layer: "presentation" },
  { id: "usecase", name: "Use case", layer: "domain" },
  { id: "repo", name: "Repository", layer: "data" },
  { id: "source", name: "Data source", layer: "data" },
  { id: "api", name: "Backend", layer: "external" },
];

// The AI scenario's external node is the backend that calls the model.
const nodeName = (id: NodeId, scenario: Scenario) =>
  id === "api" && scenario === "ai" ? "Backend + LLM" : NODES.find((n) => n.id === id)!.name;

const LAYERS = [
  { label: "presentation", span: "col-span-2", color: "border-violet-500/40 text-violet-600 dark:text-violet-300" },
  { label: "domain", span: "col-span-1", color: "border-sky-500/40 text-sky-600 dark:text-sky-300" },
  { label: "data", span: "col-span-2", color: "border-emerald-500/40 text-emerald-600 dark:text-emerald-300" },
  { label: "external", span: "col-span-1", color: "border-zinc-400/50 text-zinc-500" },
];

const STEPS: Record<Scenario, { node: NodeId; msg: string; ms: number }[]> = {
  rest: [
    { node: "ui", msg: "tap “Book visit”  →  add(BookAppointmentEvent(slot))", ms: 0 },
    { node: "bloc", msg: "emit(BookingLoading())  ·  call use case", ms: 4 },
    { node: "usecase", msg: "BookAppointment.call(slot)  ·  pure Dart, no Flutter", ms: 6 },
    { node: "repo", msg: "AppointmentRepositoryImpl.book(slot)", ms: 7 },
    { node: "source", msg: "dio.post('/appointments', data: slot.toJson())", ms: 9 },
    { node: "api", msg: "201 Created", ms: 184 },
    { node: "source", msg: "AppointmentModel.fromJson(response.data)", ms: 186 },
    { node: "repo", msg: "model.toEntity()  ·  models never leave the data layer", ms: 187 },
    { node: "bloc", msg: "emit(BookingSuccess(appointment))", ms: 188 },
    { node: "ui", msg: "BlocBuilder rebuilds  →  confirmation card", ms: 196 },
  ],
  socket: [
    { node: "api", msg: "server emits 'message' on room patient-42", ms: 0 },
    { node: "source", msg: "socket.on('message')  →  StreamController.add(model)", ms: 3 },
    { node: "repo", msg: "stream.map((m) => m.toEntity())", ms: 4 },
    { node: "usecase", msg: "WatchMessages(roomId)  →  Stream<MessageEntity>", ms: 4 },
    { node: "bloc", msg: "emit.forEach(stream)  →  ChatState(messages: [...])", ms: 5 },
    { node: "ui", msg: "new bubble animates in  ·  list stays at bottom", ms: 21 },
    { node: "source", msg: "socket dropped?  →  auto-reconnect + re-join room", ms: 5012 },
  ],
  ai: [
    { node: "ui", msg: "ask “What do my lab results mean?”  →  add(AskAssistantEvent(q))", ms: 0 },
    { node: "bloc", msg: "emit(AssistantThinking())  ·  start a cancellable stream", ms: 3 },
    { node: "usecase", msg: "AskAssistant.call(q)  ·  attach lab results as context", ms: 5 },
    { node: "repo", msg: "redact name, DOB, IDs  ·  no PHI leaves the device in the prompt", ms: 7 },
    { node: "source", msg: "POST /ai/chat  (SSE)  ·  API key lives on the server, never in the app", ms: 9 },
    { node: "api", msg: "backend → Claude  ·  system prompt + guardrails + tool: getLabRanges", ms: 412 },
    { node: "source", msg: "event: delta  →  “Your HbA1c of 5.4% is…”", ms: 640 },
    { node: "repo", msg: "delta.toEntity()  ·  stream of AnswerChunk", ms: 641 },
    { node: "bloc", msg: "emit.forEach  →  AssistantAnswering(text += chunk)", ms: 642 },
    { node: "ui", msg: "words type in live  ·  “not medical advice” + “ask your clinician” chips", ms: 655 },
    { node: "api", msg: "event: done  ·  1,284 tokens  ·  logged for evals, PHI-free", ms: 2310 },
  ],
};

const CODE: Record<Scenario, Record<NodeId, { file: string; code: string }>> = {
  rest: {
    ui: {
      file: "booking_screen.dart",
      code: `BlocBuilder<BookingBloc, BookingState>(
  builder: (context, state) => switch (state) {
    BookingLoading() => const Loader(),
    BookingSuccess(:final appointment) => BookedCard(appointment),
    BookingError() => ErrorView(context.l10n.bookingFailed),
    _ => BookButton(
        onTap: () => context.read<BookingBloc>().add(BookAppointmentEvent(slot)),
      ),
  },
)`,
    },
    bloc: {
      file: "booking_bloc.dart",
      code: `class BookingBloc extends Bloc<BookingEvent, BookingState> {
  BookingBloc(this._bookAppointment) : super(BookingInitial()) {
    on<BookAppointmentEvent>((event, emit) async {
      emit(BookingLoading());
      final result = await _bookAppointment(event.slot);
      result.fold(
        (failure) => emit(BookingError(failure)),
        (appointment) => emit(BookingSuccess(appointment)),
      );
    });
  }

  final BookAppointment _bookAppointment;
}`,
    },
    usecase: {
      file: "book_appointment.dart",
      code: `// Domain layer: pure Dart, one use case, one call()
class BookAppointment {
  const BookAppointment(this._repository);
  final AppointmentRepository _repository;

  Future<Result<AppointmentEntity>> call(Slot slot) =>
      _repository.book(slot);
}`,
    },
    repo: {
      file: "appointment_repository_impl.dart",
      code: `class AppointmentRepositoryImpl implements AppointmentRepository {
  const AppointmentRepositoryImpl(this._remote);
  final AppointmentRemoteDataSource _remote;

  @override
  Future<Result<AppointmentEntity>> book(Slot slot) async {
    try {
      final model = await _remote.book(slot);
      return Success(model.toEntity()); // models stay in data/
    } on DioException catch (e) {
      return Failure(ServerFailure.from(e));
    }
  }
}`,
    },
    source: {
      file: "appointment_remote_data_source.dart",
      code: `class AppointmentRemoteDataSourceImpl implements AppointmentRemoteDataSource {
  const AppointmentRemoteDataSourceImpl(this._dio);
  final Dio _dio;

  @override
  Future<AppointmentModel> book(Slot slot) async {
    final res = await _dio.post('/appointments', data: slot.toJson());
    return AppointmentModel.fromJson(res.data);
  }
}`,
    },
    api: {
      file: "POST /appointments",
      code: `// request
{ "providerId": "p_81", "start": "2026-12-04T10:30:00Z", "type": "tele" }

// 201 Created · 184 ms
{ "id": "apt_9f2c", "status": "scheduled", "room": "hms_7781" }`,
    },
  },
  socket: {
    ui: {
      file: "chat_screen.dart",
      code: `BlocBuilder<ChatBloc, ChatState>(
  buildWhen: (a, b) => a.messages != b.messages,
  builder: (context, state) => ListView.builder(
    reverse: true,
    itemCount: state.messages.length,
    itemBuilder: (_, i) => MessageBubble(state.messages[i]),
  ),
)`,
    },
    bloc: {
      file: "chat_bloc.dart",
      code: `on<ChatOpened>((event, emit) => emit.forEach<MessageEntity>(
  _watchMessages(event.roomId),
  onData: (message) => state.copyWith(
    messages: [message, ...state.messages],
  ),
  onError: (_, __) => state.copyWith(connection: Connection.retrying),
));`,
    },
    usecase: {
      file: "watch_messages.dart",
      code: `class WatchMessages {
  const WatchMessages(this._repository);
  final ChatRepository _repository;

  Stream<MessageEntity> call(String roomId) =>
      _repository.messages(roomId);
}`,
    },
    repo: {
      file: "chat_repository_impl.dart",
      code: `@override
Stream<MessageEntity> messages(String roomId) {
  _socket.join(roomId);
  return _socket.messages
      .where((m) => m.roomId == roomId)
      .map((m) => m.toEntity());
}`,
    },
    source: {
      file: "chat_socket_data_source.dart",
      code: `class ChatSocketDataSource {
  ChatSocketDataSource(this._socket) {
    _socket
      ..on('message', (json) => _messages.add(MessageModel.fromJson(json)))
      ..onReconnect((_) => _rooms.forEach(join)); // survive flaky networks
  }

  final io.Socket _socket;
  final _rooms = <String>{};
  final _messages = StreamController<MessageModel>.broadcast();
  Stream<MessageModel> get messages => _messages.stream;

  void join(String roomId) => _socket.emit('join', _rooms..add(roomId));
}`,
    },
    api: {
      file: "socket.io  ·  event 'message'",
      code: `{
  "roomId": "patient-42",
  "from": "dr_lee",
  "text": "Your lab results are in",
  "sentAt": "2026-12-03T09:12:44Z"
}`,
    },
  },
  ai: {
    ui: {
      file: "assistant_screen.dart",
      code: `BlocBuilder<AssistantBloc, AssistantState>(
  builder: (context, state) => switch (state) {
    AssistantThinking() => const TypingDots(),
    AssistantAnswering(:final text) => AnswerBubble(
        text,                       // grows as tokens stream in
        footer: const DisclaimerChips(), // not medical advice · ask a clinician
      ),
    AssistantError() => ErrorView(context.l10n.assistantUnavailable),
    _ => AskField(
        onSubmit: (q) => context.read<AssistantBloc>().add(AskAssistantEvent(q)),
      ),
  },
)`,
    },
    bloc: {
      file: "assistant_bloc.dart",
      code: `on<AskAssistantEvent>(
  (event, emit) async {
    emit(AssistantThinking());
    var text = '';
    await emit.forEach<AnswerChunk>(
      _askAssistant(event.question),
      onData: (chunk) => AssistantAnswering(text += chunk.delta),
      onError: (_, __) => AssistantError(),
    );
  },
  transformer: restartable(), // a new question cancels the old stream
);`,
    },
    usecase: {
      file: "ask_assistant.dart",
      code: `// Domain layer: knows "ask a question", not which model answers it
class AskAssistant {
  const AskAssistant(this._assistant, this._labs);
  final AssistantRepository _assistant;
  final LabRepository _labs;

  Stream<AnswerChunk> call(String question) async* {
    final context = await _labs.latestResults();
    yield* _assistant.ask(question, context: context);
  }
}`,
    },
    repo: {
      file: "assistant_repository_impl.dart",
      code: `@override
Stream<AnswerChunk> ask(String question, {required LabContext context}) {
  final prompt = PromptModel(
    question: question,
    labs: context.results.map(Redactor.stripIdentifiers).toList(),
  );
  return _remote
      .chat(prompt)
      .map((delta) => delta.toEntity()); // models stay in data/
}`,
    },
    source: {
      file: "assistant_remote_data_source.dart",
      code: `// The app talks to our backend; the LLM key never ships in the app.
Stream<DeltaModel> chat(PromptModel prompt) async* {
  final res = await _dio.post<ResponseBody>(
    '/ai/chat',
    data: prompt.toJson(),
    options: Options(responseType: ResponseType.stream),
  );
  yield* res.data!.stream
      .transform(const SseDecoder())
      .where((e) => e.event == 'delta')
      .map((e) => DeltaModel.fromJson(e.data));
}`,
    },
    api: {
      file: "POST /ai/chat  ·  backend → Claude",
      code: `// server side: auth, rate limit, then stream from the model
const stream = anthropic.messages.stream({
  model: "claude-sonnet-5-5",
  system: CLINICAL_SAFETY_PROMPT,   // explain, never diagnose
  tools: [getLabRanges],            // reference ranges from our DB
  messages: [{ role: "user", content: redactedPrompt }],
});

for await (const delta of stream) res.write(sse("delta", delta));
res.write(sse("done", { usage }));  // logged for evals, PHI-free`,
    },
  },
};

export function Architecture() {
  const [scenario, setScenario] = useState<Scenario>("rest");
  const [selected, setSelected] = useState<NodeId>("bloc");
  const [step, setStep] = useState(-1); // index into STEPS while running
  const [log, setLog] = useState<typeof STEPS.rest>([]);
  const timers = useRef<number[]>([]);
  const running = step >= 0;
  const steps = STEPS[scenario];
  const active = running ? steps[step].node : null;
  const prev = running && step > 0 ? steps[step - 1].node : null;

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => stop, []);

  const runFlow = () => {
    stop();
    setLog([]);
    const fast = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    steps.forEach((s, i) => {
      timers.current.push(
        window.setTimeout(() => {
          setStep(i);
          setSelected(s.node);
          setLog((l) => [...l, s]);
        }, fast ? 0 : i * 750),
      );
    });
    timers.current.push(window.setTimeout(() => setStep(-1), fast ? 0 : steps.length * 750 + 400));
  };

  const switchScenario = (s: Scenario) => {
    stop();
    setStep(-1);
    setLog([]);
    setScenario(s);
    setSelected(s === "socket" ? "source" : s === "ai" ? "api" : "bloc");
  };

  const idx = (id: NodeId) => NODES.findIndex((n) => n.id === id);
  // Edge between node i and i+1 is lit while a step crosses it.
  const edgeLit = (i: number) => active && prev && Math.min(idx(active), idx(prev)) === i && Math.abs(idx(active) - idx(prev)) === 1;
  const edgeDir = active && prev && idx(active) < idx(prev) ? "origin-right" : "origin-left";
  const snippet = CODE[scenario][selected];

  return (
    <Section id="architecture" index="05" title="How I build apps">
      <Reveal>
        <p className="max-w-2xl text-[0.9375rem] leading-relaxed text-zinc-600 dark:text-zinc-400">
          Every feature I ship follows the same Clean Architecture path, including the AI ones: an LLM is just another data source behind a repository. Press <span className="font-mono text-violet-600 dark:text-violet-400">run</span> to watch a request travel through the layers, or click any box to read its code.
        </p>
      </Reveal>

      <Reveal className="mt-8">
        <div className="card overflow-hidden">
          {/* controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-white/[0.08]">
            <div role="tablist" aria-label="Scenario" className="flex gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-white/[0.04]">
              {(
                [
                  ["rest", "REST · book a visit"],
                  ["socket", "WebSocket · live chat"],
                  ["ai", "AI · streaming assistant"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={scenario === id}
                  onClick={() => switchScenario(id)}
                  className={clsx(
                    "rounded-md px-3 py-1.5 font-mono text-[0.6875rem] transition",
                    scenario === id ? "bg-white text-zinc-900 shadow-sm dark:bg-white/10 dark:text-white" : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              onClick={runFlow}
              data-cursor={running ? "again" : "run"}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-lg px-4 py-2 text-xs font-medium text-white"
            >
              <span className="ai-gradient absolute inset-0 animate-shimmer bg-[length:200%_auto]" />
              {running ? <RotateCcw size={13} className="relative" /> : <Play size={13} className="relative fill-white" />}
              <span className="relative">{running ? "restart" : "run"}</span>
            </button>
          </div>

          {/* flow diagram */}
          <div className="px-4 pb-6 pt-5 sm:px-6">
            <div className="hidden grid-cols-6 gap-6 md:grid">
              {LAYERS.map((l) => (
                <div key={l.label} className={clsx(l.span, "border-t-2 pt-1.5 font-mono text-[0.625rem] uppercase tracking-wider", l.color)}>
                  {l.label}
                </div>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6 md:gap-6">
              {NODES.map((n, i) => {
                const isActive = active === n.id;
                return (
                  <div key={n.id} className="relative">
                    <button
                      onClick={() => setSelected(n.id)}
                      aria-pressed={selected === n.id}
                      className={clsx(
                        "relative w-full rounded-xl border px-3 py-3 text-left transition duration-300",
                        isActive
                          ? "scale-[1.04] border-violet-500 bg-violet-500/10 shadow-lg shadow-violet-500/20"
                          : selected === n.id
                            ? "border-violet-400/60 bg-white dark:bg-white/[0.04]"
                            : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-white/20",
                      )}
                    >
                      <span className="block font-mono text-[0.625rem] text-zinc-400 md:hidden">{n.layer}</span>
                      <span className="block text-sm font-medium text-zinc-900 dark:text-white">{nodeName(n.id, scenario)}</span>
                      {isActive && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 animate-ping rounded-full bg-violet-500" />}
                    </button>
                    {/* connector to the next node (desktop) */}
                    {i < NODES.length - 1 && (
                      <span className="absolute left-full top-1/2 hidden h-[2px] w-6 -translate-y-1/2 bg-zinc-200 md:block dark:bg-white/10">
                        <span className={clsx("ai-gradient absolute inset-0 transition-transform duration-500", edgeDir, edgeLit(i) ? "scale-x-100" : "scale-x-0")} />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* code + log */}
          <div className="grid border-t border-zinc-200 md:grid-cols-[1.4fr_1fr] dark:border-white/[0.08]">
            <div className="min-w-0 bg-[#0b0b0f]">
              <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-2.5 font-mono text-[0.6875rem] text-zinc-400">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                {snippet.file}
              </div>
              <pre key={scenario + selected} data-lenis-prevent className="h-[290px] animate-fade-up overflow-auto p-4 font-mono text-[0.75rem] leading-[1.65] text-zinc-300">
                {highlight(snippet.code)}
              </pre>
            </div>
            <div className="flex min-w-0 flex-col bg-zinc-50 dark:bg-white/[0.015]">
              <div className="border-b border-zinc-200 px-4 py-2.5 font-mono text-[0.6875rem] text-zinc-500 dark:border-white/[0.07]">trace</div>
              <ol data-lenis-prevent className="h-[290px] space-y-2 overflow-auto p-4 font-mono text-[0.7188rem] leading-relaxed" aria-live="polite">
                {log.length === 0 && (
                  <li className="text-zinc-400">
                    press <span className="text-violet-500">run</span> to trace {scenario === "rest" ? "a request" : scenario === "socket" ? "a live message" : "an AI answer"}…
                  </li>
                )}
                {log.map((s, i) => (
                  <li key={i} className="grid animate-fade-up grid-cols-[3.2rem_4.8rem_1fr] gap-2">
                    <span className="text-zinc-400">+{s.ms}ms</span>
                    <span className="text-violet-600 dark:text-violet-400">{nodeName(s.node, scenario)}</span>
                    <span className="break-all text-zinc-700 dark:text-zinc-300">{s.msg}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["One-way dependencies", "Presentation → domain ← data. The domain layer is pure Dart and knows nothing about Flutter or JSON."],
          ["State that fits", "BLoC for business state, ValueNotifier for widget-local UI, Cubit only for timers and streams."],
          ["Built to change", "Every string localized, every color from the design system, and a README per module kept in sync."],
          ["AI in the loop", "Coding agents work from the team's written conventions, and I review every change they make. In the app, AI is a repository like any other, with PHI redacted and keys kept server-side."],
        ].map(([t, d]) => (
          <div key={t} className="card p-4">
            <p className="text-sm font-medium text-zinc-900 dark:text-white">{t}</p>
            <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-zinc-600 dark:text-zinc-400">{d}</p>
          </div>
        ))}
      </Reveal>
    </Section>
  );
}
