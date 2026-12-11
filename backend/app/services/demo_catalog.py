"""Prepared bilingual Demo/Offline catalog for Tutor explanations and Controlled Quizzes.

All items here are strictly labeled as Prepared Demo / Controlled Bank content
when served without a live external AI model.
"""

from __future__ import annotations

from typing import Any

from app.schemas.quiz import QuizQuestionSchema
from app.schemas.tutor import LanguageCode, TutorExplanationResponse

VERIFICATION_NOTICE = (
    "Study reminder: Always verify definitions, formulas, and scheduling rules "
    "against your university syllabus and prescribed textbook."
)


def _match_topic_key(topic: str, subject: str) -> str | None:
    text = f"{subject} {topic}".lower()
    if any(k in text for k in ("process scheduling", "cpu scheduling", "scheduler", "round robin", "fcfs", "sjf", "process state")):
        return "os-process-scheduling"
    if any(k in text for k in ("normaliz", "1nf", "2nf", "3nf", "bcnf", "dbms")):
        return "dbms-normalization"
    if any(k in text for k in ("tcp", "handshake", "three-way", "syn", "ack", "network")):
        return "cn-tcp-handshake"
    if any(k in text for k in ("dfa", "nfa", "finite automata", "automata", "theory of computation")):
        return "toc-finite-automata"
    if any(k in text for k in ("gradient descent", "learning rate", "backpropagation", "machine learning", "ai")):
        return "aiml-gradient-descent"
    return None


def get_prepared_tutor_explanation(
    subject: str,
    topic: str,
    language: LanguageCode,
    reason_label: str = "Demo Mode (Prepared Example — No Live AI Key Configured)",
) -> TutorExplanationResponse:
    """Return an accurate prepared explanation if matched, or a transparent study template."""
    topic_key = _match_topic_key(topic, subject)

    if topic_key == "os-process-scheduling":
        return _process_scheduling_explanation(topic, language, reason_label)
    if topic_key == "dbms-normalization":
        return _dbms_normalization_explanation(topic, language, reason_label)
    if topic_key == "cn-tcp-handshake":
        return _tcp_handshake_explanation(topic, language, reason_label)
    if topic_key == "toc-finite-automata":
        return _finite_automata_explanation(topic, language, reason_label)
    if topic_key == "aiml-gradient-descent":
        return _gradient_descent_explanation(topic, language, reason_label)

    # Generic honest fallback template when user asks a custom topic without a live AI key.
    return _generic_demo_fallback(subject, topic, language, reason_label)


def _process_scheduling_explanation(
    topic: str,
    language: LanguageCode,
    mode_label: str,
) -> TutorExplanationResponse:
    if language == "english":
        return TutorExplanationResponse(
            topic=topic or "Process Scheduling",
            subject="Operating Systems",
            language=language,
            mode="demo",
            mode_label=mode_label,
            provider_used="prepared_demo_catalog",
            simple_definition=(
                "Process scheduling is how the Operating System decides which ready process "
                "gets the CPU next and for how long, so multiple programs share the processor fairly and efficiently."
            ),
            why_important=(
                "A CPU core can execute only one instruction stream at a time. Without scheduling, "
                "one slow or long-running program could freeze your browser, compiler, and music player."
            ),
            step_by_step=[
                "Step 1 — Ready Queue: Programs loaded in RAM waiting for the CPU sit inside the Ready Queue.",
                "Step 2 — Scheduler Decision: The Short-Term CPU Scheduler picks the next process using rules like FCFS, SJF, Priority, or Round Robin.",
                "Step 3 — Context Switch & Dispatch: The Dispatcher saves the current process's registers in its PCB and loads the selected process onto the CPU.",
                "Step 4 — Wait or Complete: If the process needs I/O (disk/network) or its time quantum ends, it leaves the CPU and moves to Waiting or back to Ready.",
            ],
            practical_example=(
                "Think of a college printer queue or doctor's clinic. In Round Robin scheduling, each student gets "
                "a 2-minute turn (time quantum). If your task finishes early, the next person goes immediately; "
                "if not, you return to the end of the line so everyone makes progress."
            ),
            important_terms=[
                {"term": "Ready Queue", "meaning": "List of processes in main memory ready and waiting for CPU allocation."},
                {"term": "PCB (Process Control Block)", "meaning": "Data structure storing a process's state, program counter, and CPU registers."},
                {"term": "Context Switch", "meaning": "Saving the state of the running process and restoring the next process's state."},
                {"term": "Turnaround Time", "meaning": "Total time from process submission until completion."},
            ],
            common_misunderstanding=(
                "Many students confuse Preemptive and Non-Preemptive scheduling: Non-preemptive scheduling keeps the CPU "
                "until a process finishes or blocks for I/O, whereas Preemptive scheduling (like Round Robin) can pause a running "
                "process mid-execution when its time slice expires or a higher-priority process arrives."
            ),
            short_recap=(
                "Process scheduling keeps the CPU busy and responsive by cycling processes cleanly between Ready, Running, and Waiting states."
            ),
            suggested_practice_question=(
                "Which scheduling policy gives every process a fixed small time slice (time quantum) in cyclic order?"
            ),
            verification_notice=VERIFICATION_NOTICE,
            related_quiz_topic_id="os-process-scheduling",
        )

    if language == "tamil":
        return TutorExplanationResponse(
            topic=topic or "Process Scheduling (செயல்முறை திட்டமிடல்)",
            subject="Operating Systems",
            language=language,
            mode="demo",
            mode_label=mode_label,
            provider_used="prepared_demo_catalog",
            simple_definition=(
                "செயல்முறை திட்டமிடல் (Process Scheduling) என்பது Ready நிலையில் காத்திருக்கும் பல நிரல்களில் "
                "எந்த நிரலுக்கு அடுத்து CPU வழங்கப்பட வேண்டும் என்பதை Operating System தீர்மானிக்கும் முறையாகும்."
            ),
            why_important=(
                "ஒரு CPU கோர் ஒரே நேரத்தில் ஒரு செயல்முறையை மட்டுமே இயக்கும். திட்டமிடல் இல்லையென்றால், "
                "ஒரு பெரிய நிரல் முழு கணினியையும் தாமதப்படுத்தும்."
            ),
            step_by_step=[
                "படி 1 — Ready Queue: நினைவகத்தில் (RAM) இயங்கத் தயாராக இருக்கும் செயல்முறைகள் வரிசையில் காத்திருக்கும்.",
                "படி 2 — Scheduler தேர்வு: Short-Term Scheduler (FCFS, SJF, Round Robin போன்ற விதிகளால்) அடுத்த செயல்முறையைத் தேர்ந்தெடுக்கும்.",
                "படி 3 — Context Switch & Dispatcher: முந்தைய செயல்முறையின் நிலையை PCB-இல் சேமித்து, புதிய செயல்முறையை CPU-இல் இயக்கும்.",
                "படி 4 — I/O அல்லது நேர முடிவு: I/O தேவைப்பட்டால் Waiting நிலைக்கும், time quantum முடிந்தால் மீண்டும் Ready நிலைக்கும் செல்லும்.",
            ],
            practical_example=(
                "ஒரு மருத்துவமனையில் டோக்கன் வரிசை போல் நினைத்துக்கொள்ளுங்கள். Round Robin முறையில் ஒவ்வொருவருக்கும் "
                "ஒரு குறிப்பிட்ட நேரம் (time quantum) மட்டுமே கொடுக்கப்படும்; வேலை முடியவில்லை என்றால் மீண்டும் வரிசையின் இறுதிக்குச் செல்வார்கள்."
            ),
            important_terms=[
                {"term": "Ready Queue", "meaning": "CPU கிடைக்கக் காத்திருக்கும் செயல்முறைகளின் வரிசை."},
                {"term": "PCB (Process Control Block)", "meaning": "செயல்முறையின் நிலை மற்றும் register விவரங்களைச் சேமிக்கும் அமைப்பு."},
                {"term": "Context Switch", "meaning": "ஒரு செயல்முறையின் நிலையைச் சேமித்து மற்றொன்றை CPU-இல் ஏற்றும் செயல்."},
                {"term": "Turnaround Time", "meaning": "செயல்முறை தொடங்கியதிலிருந்து முழுமையாக முடியும் வரை ஆகும் மொத்த நேரம்."},
            ],
            common_misunderstanding=(
                "Preemptive மற்றும் Non-Preemptive திட்டமிடலைப் பலரும் குழப்புகிறார்கள்: Non-Preemptive-இல் ஒரு செயல்முறை "
                "முடியும் வரை அல்லது I/O-க்குச் செல்லும் வரை CPU விடப்படாது; ஆனால் Preemptive-இல் நேர வரம்பு முடிந்தால் இடையிலேயே மாற்றலாம்."
            ),
            short_recap=(
                "CPU நேரத்தை நியாயமாகப் பகிர்ந்து, கணினியை வேகமாக வைத்திருக்க Process Scheduling உதவுகிறது."
            ),
            suggested_practice_question=(
                "ஒவ்வொரு செயல்முறைக்கும் சமமான சிறிய நேர அளவு (Time Quantum) வழங்கும் திட்டமிடல் முறை எது?"
            ),
            verification_notice=VERIFICATION_NOTICE,
            related_quiz_topic_id="os-process-scheduling",
        )

    # Default & Core Demo: Tamil + English (Tanglish / natural bilingual clarity)
    return TutorExplanationResponse(
        topic=topic or "Process Scheduling",
        subject="Operating Systems",
        language="tamil_english",
        mode="demo",
        mode_label=mode_label,
        provider_used="prepared_demo_catalog",
        simple_definition=(
            "Process Scheduling என்பது Operating System (OS) பயன்படுத்தும் ஒரு முக்கியமான முறை. "
            "நிறைய programs (processes) RAM-இல் run ஆக wait பண்ணும்போது, எந்த process-க்கு அடுத்து "
            "CPU time கொடுக்க வேண்டும் என்று OS decide செய்வது தான் Process Scheduling."
        ),
        why_important=(
            "ஒரு CPU core ஒரே time-இல் ஒரு process-ஐ மட்டுமே run பண்ண முடியும். Scheduling இல்லையென்றால், "
            "ஒரு heavy program run ஆகும்போது உங்கள் browser, code editor எல்லாமே hang ஆகிவிடும்."
        ),
        step_by_step=[
            "Step 1 — Ready Queue: Run ஆக தயாராக இருக்கும் processes அனைத்தும் Ready Queue-வில் வரிசையாக இருக்கும்.",
            "Step 2 — Scheduler Selection: CPU Scheduler (FCFS, SJF, Priority, அல்லது Round Robin rule மூலம்) அடுத்த process-ஐ select செய்யும்.",
            "Step 3 — Context Switch (Dispatcher): பழைய process-ன் current state-ஐ PCB-இல் save செய்துவிட்டு, புது process-ஐ CPU-க்கு load செய்யும்.",
            "Step 4 — Wait or Re-queue: அந்த process-க்கு disk/I/O தேவைப்பட்டால் Waiting state-க்கு போகும்; Round Robin time quantum முடிந்தால் மீண்டும் Ready Queue-க்கு திரும்பும்.",
        ],
        practical_example=(
            "கல்லூரி computer lab printer queue அல்லது ATM வரிசையை நினைத்துப் பாருங்கள். Round Robin scheduling-இல் "
            "ஒவ்வொரு மாணவருக்கும் 2 நிமிடம் (time quantum) மட்டுமே கிடைக்கும். வேலை முடிந்தால் வெளியில் போவார்கள்; "
            "முடியவில்லை என்றால் line-ன் கடைசியில் நின்று அடுத்த turn-க்கு wait பண்ணுவார்கள்—அப்போது தான் யாருக்கும் starvation வராது."
        ),
        important_terms=[
            {"term": "Ready Queue", "meaning": "CPU கிடைத்தவுடன் run ஆகத் தயாராக இருக்கும் processes வரிசை."},
            {"term": "PCB (Process Control Block)", "meaning": "ஒரு process-ன் state, program counter, registers ஆகியவற்றை store செய்யும் record."},
            {"term": "Context Switch", "meaning": "இப்போது run ஆகும் process-ஐ pause செய்து save பண்ணி, அடுத்த process-ஐ CPU-இல் load செய்யும் செயல்."},
            {"term": "Turnaround Time", "meaning": "ஒரு process submit ஆன நேரத்திலிருந்து complete ஆகும் வரை எடுத்த மொத்த நேரம்."},
        ],
        common_misunderstanding=(
            "பல students Preemptive vs Non-Preemptive scheduling-ஐ குழப்புகிறார்கள்: Non-Preemptive-இல் ஒரு process "
            "தானாக முடியும் வரை (அல்லது I/O-க்கு போகும் வரை) CPU-ஐ எடுக்க முடியாது. ஆனால் Preemptive scheduling-இல் "
            "(உதா: Round Robin) time quantum முடிந்தாலோ அல்லது high-priority process வந்தாலோ OS நடுவிலேயே CPU-ஐ மாற்றும்."
        ),
        short_recap=(
            "Process Scheduling = Ready Queue-இல் இருக்கும் processes-க்கு fair-ஆகவும் fast-ஆகவும் CPU time பிரித்துக் கொடுக்கும் OS mechanism."
        ),
        suggested_practice_question=(
            "Round Robin scheduling-இல் ஒரு process தன் time quantum முடிந்தும் இன்னும் complete ஆகவில்லை என்றால், அது எந்த state-க்கு செல்லும்?"
        ),
        verification_notice=VERIFICATION_NOTICE,
        related_quiz_topic_id="os-process-scheduling",
    )


def _dbms_normalization_explanation(topic: str, language: LanguageCode, mode_label: str) -> TutorExplanationResponse:
    if language == "english":
        return TutorExplanationResponse(
            topic=topic or "Database Normalization (1NF, 2NF, 3NF)",
            subject="Database Management Systems",
            language=language,
            mode="demo",
            mode_label=mode_label,
            provider_used="prepared_demo_catalog",
            simple_definition="Normalization organizes relational tables to reduce duplicate data and prevent insert, update, and delete anomalies.",
            why_important="Repeating student or department details in every row wastes storage and creates inconsistent records when one value is updated.",
            step_by_step=[
                "Step 1 — 1NF (Atomic Values): Ensure every column holds a single atomic value with no repeating groups.",
                "Step 2 — 2NF (No Partial Dependency): Every non-key attribute must depend on the entire primary key.",
                "Step 3 — 3NF (No Transitive Dependency): Non-key attributes must not depend on other non-key attributes.",
            ],
            practical_example="Instead of repeating the Department HOD name in 1,000 student rows, keep `Departments(dept_id, hod_name)` separate and link with `dept_id`.",
            important_terms=[
                {"term": "Primary Key", "meaning": "Unique identifier for each row in a table."},
                {"term": "Functional Dependency", "meaning": "Relationship where one attribute uniquely determines another (A -> B)."},
                {"term": "Update Anomaly", "meaning": "Inconsistency caused when duplicate copies of data are updated only partially."},
            ],
            common_misunderstanding="Normalization does not mean splitting every single column into its own table—over-normalizing can slow down read-heavy queries with excessive joins.",
            short_recap="1NF removes multi-valued cells, 2NF removes partial key dependencies, and 3NF removes transitive dependencies.",
            suggested_practice_question="Which normal form specifically eliminates partial dependencies on a composite primary key?",
            verification_notice=VERIFICATION_NOTICE,
            related_quiz_topic_id="dbms-normalization",
        )

    return TutorExplanationResponse(
        topic=topic or "Database Normalization (1NF, 2NF, 3NF)",
        subject="Database Management Systems",
        language=language,
        mode="demo",
        mode_label=mode_label,
        provider_used="prepared_demo_catalog",
        simple_definition=(
            "Normalization என்பது ஒரு database table-இல் duplicate data (மீண்டும் மீண்டும் ஒரே தகவல்) வருவதைக் குறைத்து, "
            "data inconsistency (தவறான மாறுபாடுகள்) வராமல் table-களை clean-ஆக split பண்ணி design செய்யும் முறை."
        ),
        why_important=(
            "ஒரே department HOD பெயரை 500 student rows-இல் copy பண்ணி வைத்தால், HOD மாறும்போது 500 இடத்திலும் update பண்ண வேண்டும்; "
            "ஒரு row தவறானால் data mismatch (update anomaly) உருவாகும்."
        ),
        step_by_step=[
            "Step 1 — 1NF (Atomic Values): ஒரு cell-இல் ஒரே ஒரு value மட்டுமே இருக்க வேண்டும் (comma போட்டு பல phone numbers எழுதக் கூடாது).",
            "Step 2 — 2NF (No Partial Dependency): Composite primary key இருந்தால், non-key columns அந்த key-ன் பாதி பகுதியை மட்டும் நம்பி இருக்கக் கூடாது.",
            "Step 3 — 3NF (No Transitive Dependency): ஒரு non-key column இன்னொரு non-key column-ஐ depend பண்ணி இருக்கக் கூடாது.",
        ],
        practical_example=(
            "Student table-இல் `student_id, name, dept_id, dept_hod` வைப்பதற்கு பதில், `Students(student_id, name, dept_id)` "
            "மற்றும் `Departments(dept_id, dept_hod)` என பிரித்தால் HOD பெயர் ஒரே இடத்தில் update ஆகும்."
        ),
        important_terms=[
            {"term": "Functional Dependency (A -> B)", "meaning": "A தெரிந்தால் B-ஐ உறுதியாக கண்டுபிடிக்க முடியும் என்ற தொடர்பு."},
            {"term": "Composite Key", "meaning": "இரண்டு அல்லது அதற்கு மேற்பட்ட columns சேர்ந்து உருவாக்கும் Primary Key."},
            {"term": "Update Anomaly", "meaning": "Duplicate data-வை எல்லா இடத்திலும் மாற்றாமல் விடுவதால் வரும் data பிழை."},
        ],
        common_misunderstanding=(
            "Normalization என்றால் எப்போதும் எவ்வளவு முடியுமோ அவ்வளவு tables-ஆக உடைப்பதல்ல; "
            "தேவைக்கு அதிகமாக பிரித்தால் JOIN queries அதிகமாகி performance குறையலாம்."
        ),
        short_recap="1NF = Atomic values, 2NF = Full primary key dependency, 3NF = No transitive dependency.",
        suggested_practice_question="ஒரு column இன்னொரு non-key column-ஐ depend பண்ணாமல் இருக்க எந்த Normal Form தேவை?",
        verification_notice=VERIFICATION_NOTICE,
        related_quiz_topic_id="dbms-normalization",
    )


def _tcp_handshake_explanation(topic: str, language: LanguageCode, mode_label: str) -> TutorExplanationResponse:
    if language == "english":
        return TutorExplanationResponse(
            topic=topic or "TCP 3-Way Handshake",
            subject="Computer Networks",
            language=language,
            mode="demo",
            mode_label=mode_label,
            provider_used="prepared_demo_catalog",
            simple_definition="The TCP 3-Way Handshake establishes a reliable bidirectional connection between client and server before sending application data.",
            why_important="Both sides must agree on starting sequence numbers so lost or reordered packets can be detected and retransmitted accurately.",
            step_by_step=[
                "Step 1 — SYN: Client sends a SYN packet with its initial sequence number (ISN = x).",
                "Step 2 — SYN-ACK: Server replies with SYN (ISN = y) and ACK (x + 1) to confirm receipt.",
                "Step 3 — ACK: Client sends ACK (y + 1), moving both endpoints into ESTABLISHED state.",
            ],
            practical_example="Like calling a friend on the phone: 'Can you hear me?' (SYN) -> 'Yes, I hear you; can you hear me?' (SYN-ACK) -> 'Yes, let us talk!' (ACK).",
            important_terms=[
                {"term": "SYN Flag", "meaning": "Synchronize flag used to initiate a connection and share sequence number."},
                {"term": "ACK Flag", "meaning": "Acknowledgment flag confirming receipt of the other side's sequence number."},
                {"term": "ISN", "meaning": "Initial Sequence Number chosen to track ordered bytes."},
            ],
            common_misunderstanding="ACK values acknowledge the *next expected* sequence number (x + 1), not x itself.",
            short_recap="SYN -> SYN-ACK -> ACK synchronizes both sides before data flows.",
            suggested_practice_question="In Step 2 of a TCP handshake, which two flags are set by the server?",
            verification_notice=VERIFICATION_NOTICE,
            related_quiz_topic_id="cn-tcp-handshake",
        )

    return TutorExplanationResponse(
        topic=topic or "TCP 3-Way Handshake",
        subject="Computer Networks",
        language=language,
        mode="demo",
        mode_label=mode_label,
        provider_used="prepared_demo_catalog",
        simple_definition=(
            "TCP 3-Way Handshake என்பது data அனுப்புவதற்கு முன் Client மற்றும் Server இரண்டும் "
            "நம்பகமான (reliable) connection-ஐ confirm செய்துகொள்ளும் 3-படி உரையாடல்."
        ),
        why_important=(
            "Network-இல் packets தாமதமாகவோ அல்லது order மாறியோ வரலாம். இரண்டு பக்கமும் ஆரம்ப sequence numbers-ஐ "
            "முன்கூட்டியே agree பண்ணினால்தான் data loss-ஐ கண்டுபிடிக்க முடியும்."
        ),
        step_by_step=[
            "Step 1 — SYN: Client தன் Initial Sequence Number (x) உடன் SYN packet-ஐ server-க்கு அனுப்பும்.",
            "Step 2 — SYN-ACK: Server அதைப் பெற்றதை உறுதி செய்ய ACK(x+1) மற்றும் தன் சொந்த SYN(y) சேர்த்து அனுப்பும்.",
            "Step 3 — ACK: Client ACK(y+1) அனுப்பியவுடன் இரண்டு பக்கமும் ESTABLISHED state-க்கு வந்து data அனுப்பத் தொடங்கும்.",
        ],
        practical_example=(
            "போனில் பேசத் தொடங்கும்போது: 'ஹலோ கேட்குதா?' (SYN) -> 'ஆமா கேட்குது, என் குரல் கேட்குதா?' (SYN-ACK) -> 'ஆமா பேசலாம்!' (ACK)."
        ),
        important_terms=[
            {"term": "SYN", "meaning": "Connection தொடங்கவும் sequence number share செய்யவும் உதவும் TCP flag."},
            {"term": "ACK", "meaning": "எதிர்புறம் அனுப்பிய data/sequence கிடைத்துவிட்டது என்று confirm செய்யும் flag."},
            {"term": "ESTABLISHED", "meaning": "Handshake முடிந்து data பரிமாற்றத்திற்கு தயாரான நிலை."},
        ],
        common_misunderstanding=(
            "பலர் ACK number அதே x என்று நினைக்கிறார்கள்; உண்மையில் அடுத்ததாக எதிர்பார்க்கும் byte ஆன x + 1 தான் ACK-இல் வரும்."
        ),
        short_recap="SYN -> SYN-ACK -> ACK மூலம் இரண்டு பக்க connection-ம் confirm ஆகிறது.",
        suggested_practice_question="Client sequence x = 100 அனுப்பினால், Server அனுப்பும் ACK மதிப்பு என்னவாக இருக்கும்?",
        verification_notice=VERIFICATION_NOTICE,
        related_quiz_topic_id="cn-tcp-handshake",
    )


def _finite_automata_explanation(topic: str, language: LanguageCode, mode_label: str) -> TutorExplanationResponse:
    if language == "english":
        return TutorExplanationResponse(
            topic=topic or "DFA vs NFA (Finite Automata)",
            subject="Theory of Computation",
            language=language,
            mode="demo",
            mode_label=mode_label,
            provider_used="prepared_demo_catalog",
            simple_definition="Finite Automata are abstract state machines that recognize regular languages; DFA has exactly one transition per symbol while NFA allows multiple or epsilon choices.",
            why_important="They power lexical analyzers in compilers, regular expression engines, and protocol state validation.",
            step_by_step=[
                "Step 1 — States & Alphabet: Define finite states Q, input alphabet Sigma, and start state q0.",
                "Step 2 — Transitions: In a DFA, every (state, symbol) pair leads to one unique next state; in an NFA, it can lead to 0, 1, or many states.",
                "Step 3 — Acceptance: After reading the string, if an active state lies in Final States F, the string is accepted.",
            ],
            practical_example="A vending machine state diagram: inserting a 10-rupee coin moves deterministically from Rs.0 to Rs.10 (DFA behavior).",
            important_terms=[
                {"term": "DFA", "meaning": "Deterministic Finite Automaton: unique next state per symbol, no epsilon transitions."},
                {"term": "NFA", "meaning": "Nondeterministic Finite Automaton: supports multiple next states and epsilon moves."},
                {"term": "Regular Language", "meaning": "Class of formal languages recognizable by DFA and NFA alike."},
            ],
            common_misunderstanding="Students often assume NFAs recognize more languages than DFAs—actually both recognize the exact same class (Regular Languages)!",
            short_recap="Every NFA can be converted to an equivalent DFA via subset construction, though the DFA may have more states.",
            suggested_practice_question="True or False: Non-deterministic Finite Automata recognize strictly more languages than Deterministic Finite Automata.",
            verification_notice=VERIFICATION_NOTICE,
            related_quiz_topic_id="toc-finite-automata",
        )

    return TutorExplanationResponse(
        topic=topic or "DFA vs NFA (Finite Automata)",
        subject="Theory of Computation",
        language=language,
        mode="demo",
        mode_label=mode_label,
        provider_used="prepared_demo_catalog",
        simple_definition=(
            "Finite Automata என்பது input string valid-ஆ இல்லையா என்று check பண்ணும் state machine. "
            "DFA-இல் ஒரு symbol வந்தால் ஒரே ஒரு அடுத்த state மட்டுமே இருக்கும்; NFA-இல் பல வழிகள் அல்லது epsilon moves இருக்கலாம்."
        ),
        why_important=(
            "Compiler-ன் lexical analysis (tokens பிரிப்பது) மற்றும் regex search engines அனைத்தும் Finite Automata அடிப்படையிலேயே இயங்குகின்றன."
        ),
        step_by_step=[
            "Step 1 — States (Q) & Alphabet: Start state q0-இல் இருந்து input symbols-ஐ ஒவ்வொன்றாக read செய்யும்.",
            "Step 2 — Transition Rule: DFA-இல் ஒவ்வொரு (state, input)-க்கும் ஒரே ஒரு வழி; NFA-இல் 0, 1, அல்லது பல வழிகள் இருக்கலாம்.",
            "Step 3 — Final State Check: String முடிந்ததும் machine Final State F-இல் நின்றால் string ACCEPT ஆகும்.",
        ],
        practical_example=(
            "OTP அல்லது password format rule check பண்ணும் state flow: ஒவ்வொரு எழுத்தும் சரியான அடுத்த நிலைக்குக் கொண்டு போனால் Accept."
        ),
        important_terms=[
            {"term": "DFA", "meaning": "ஒவ்வொரு input-க்கும் ஒரே ஒரு fixed transition உள்ள deterministic machine."},
            {"term": "NFA", "meaning": "ஒரே input-க்கு பல next states அல்லது epsilon (வெற்று) move அனுமதிக்கும் machine."},
            {"term": "Epsilon (ε) Move", "meaning": "எந்த input character-ம் read பண்ணாமலேயே அடுத்த state-க்கு நகரும் நிலை."},
        ],
        common_misunderstanding=(
            "NFA அதிகமான languages-ஐ accept பண்ணும் என்று பலர் தவறாக நினைக்கிறார்கள்—உண்மையில் DFA மற்றும் NFA இரண்டும் "
            "ஒரே Regular Languages-ஐத் தான் accept பண்ணும் (power சமம்!)."
        ),
        short_recap="DFA = unique path per symbol; NFA = flexible paths; computational power இரண்டும் சமம்.",
        suggested_practice_question="DFA மற்றும் NFA எவற்றின் recognizing power அதிகம்—DFA, NFA, அல்லது இரண்டும் சமமா?",
        verification_notice=VERIFICATION_NOTICE,
        related_quiz_topic_id="toc-finite-automata",
    )


def _gradient_descent_explanation(topic: str, language: LanguageCode, mode_label: str) -> TutorExplanationResponse:
    if language == "english":
        return TutorExplanationResponse(
            topic=topic or "Gradient Descent",
            subject="Artificial Intelligence and Machine Learning",
            language=language,
            mode="demo",
            mode_label=mode_label,
            provider_used="prepared_demo_catalog",
            simple_definition="Gradient Descent is an iterative optimization algorithm that updates model weights step by step in the opposite direction of the loss gradient to minimize error.",
            why_important="Without optimization, neural networks and regression models cannot learn accurate parameters from training data.",
            step_by_step=[
                "Step 1 — Forward Pass & Loss: Compute predictions and measure error with a loss function (like MSE).",
                "Step 2 — Compute Gradient: Find the derivative (slope) of loss with respect to each weight.",
                "Step 3 — Update Weights: Move weights opposite to the slope scaled by learning rate alpha: w = w - alpha * grad.",
            ],
            practical_example="Walking blindfolded down a foggy hill by feeling which direction slopes downward under your feet and taking measured steps.",
            important_terms=[
                {"term": "Learning Rate (alpha)", "meaning": "Step size controlling how big each weight update is."},
                {"term": "Gradient", "meaning": "Vector of partial derivatives pointing in the direction of steepest increase."},
                {"term": "Local Minimum", "meaning": "Valley where surrounding points are higher, though a deeper global minimum may exist."},
            ],
            common_misunderstanding="Setting a huge learning rate does not always train faster—it can overshoot the valley and make loss diverge.",
            short_recap="Measure error -> find slope -> step downhill repeatedly until loss stabilizes.",
            suggested_practice_question="What happens during training if the learning rate is set far too high?",
            verification_notice=VERIFICATION_NOTICE,
            related_quiz_topic_id="aiml-gradient-descent",
        )

    return TutorExplanationResponse(
        topic=topic or "Gradient Descent",
        subject="Artificial Intelligence and Machine Learning",
        language=language,
        mode="demo",
        mode_label=mode_label,
        provider_used="prepared_demo_catalog",
        simple_definition=(
            "Gradient Descent என்பது Machine Learning model-ன் error (Loss)-ஐ குறைக்க, slope (gradient)-க்கு எதிர் திசையில் "
            "weights-ஐ படிப்படியாக update செய்யும் optimization algorithm."
        ),
        why_important=(
            "Model-க்கு correct weights தானாகத் தெரியாது. Training data-வில் இருந்து error குறைவான மதிப்புகளைக் கண்டுபிடிக்க Gradient Descent அவசியம்."
        ),
        step_by_step=[
            "Step 1 — Loss கணக்கிடுதல்: Model predict செய்த மதிப்புக்கும் உண்மையான விடைக்கும் உள்ள error-ஐ கணக்கிடுதல்.",
            "Step 2 — Gradient (Slope) கண்டுபிடித்தல்: Weight-ஐ மாற்றினால் error எந்த திசையில் உயரும்/குறையும் என்று derivative மூலம் கண்டுபிடித்தல்.",
            "Step 3 — Weight Update: Learning rate (alpha) அளவில் எதிர் திசையில் நகர்த்துதல்: w_new = w_old - alpha * gradient.",
        ],
        practical_example=(
            "பனிமூட்டமான மலையில் கீழே இறங்கும்போது காலுக்குக் கீழே எந்தப் பக்கம் சரிவு இருக்கிறதோ அந்தப் பக்கம் "
            "சின்னச் சின்ன அடிகளாக எடுத்து பள்ளத்தை (minimum loss) அடைவது போல."
        ),
        important_terms=[
            {"term": "Learning Rate (α)", "meaning": "ஒவ்வொரு step-இலும் weight எவ்வளவு தூரம் மாற வேண்டும் என்ற அளவு."},
            {"term": "Loss Function", "meaning": "Model எவ்வளவு தவறு செய்கிறது என்பதைக் காட்டும் எண்."},
            {"term": "Convergence", "meaning": "Error குறையாமல் குறைந்தபட்ச நிலையில் நிலைத்திருக்கும் தருணம்."},
        ],
        common_misunderstanding=(
            "Learning rate மிக அதிகமாக வைத்தால் வேகமாக கற்கும் என்று நினைக்கக்கூடாது—மிகப் பெரிய step எடுத்தால் "
            "minimum-ஐ தாண்டி குதித்து loss இன்னும் அதிகமாக (diverge) ஆகிவிடும்."
        ),
        short_recap="Error அளவு -> Slope திசை -> Learning rate step மூலம் குறைந்த error-ஐ நோக்கி நகர்தல்.",
        suggested_practice_question="Learning rate மிக அதிகமாக இருந்தால் Gradient Descent-இல் என்ன சிக்கல் ஏற்படும்?",
        verification_notice=VERIFICATION_NOTICE,
        related_quiz_topic_id="aiml-gradient-descent",
    )


def _generic_demo_fallback(
    subject: str,
    topic: str,
    language: LanguageCode,
    mode_label: str,
) -> TutorExplanationResponse:
    """Honest fallback when no live AI key is configured and topic is outside starter examples."""
    if language == "english":
        return TutorExplanationResponse(
            topic=topic,
            subject=subject,
            language=language,
            mode="demo",
            mode_label=f"{mode_label} — Topic Outside Prepared Starter Bank",
            provider_used="prepared_demo_catalog",
            simple_definition=(
                f"Live AI is currently not configured on the backend, so this is a structured study guide "
                f"framework for '{topic}' in {subject} rather than a live model answer."
            ),
            why_important=(
                "Breaking any unfamiliar engineering concept into definition, purpose, steps, example, and common pitfalls "
                "improves retention far better than memorizing paragraphs."
            ),
            step_by_step=[
                f"Step 1 — Core Goal: Identify what problem '{topic}' solves inside {subject}.",
                "Step 2 — Inputs & Outputs: Note what triggers this mechanism and what state or result changes.",
                "Step 3 — Trade-offs: Compare time complexity, memory cost, or reliability against simpler alternatives.",
            ],
            practical_example=(
                f"Try searching '{topic}' in your course notes or configure GEMINI_API_KEY / OPENAI_API_KEY in backend .env "
                "for live tailored Tamil-English examples, or open a starter concept like Process Scheduling."
            ),
            important_terms=[
                {"term": topic, "meaning": f"Target concept requested under {subject}; verify exact textbook definition."},
                {"term": "Demo Mode Notice", "meaning": "Prepared offline study structure shown honestly when no API key is active."},
            ],
            common_misunderstanding=(
                "Do not mistake an offline study template for a live AI response—connect an API key in backend .env to generate "
                "topic-specific Tamil-English explanations for arbitrary queries."
            ),
            short_recap=(
                f"Use this 8-step frame to organize '{topic}', or pick a full starter topic under Engineering Concepts."
            ),
            suggested_practice_question=f"Can you state one real-world engineering problem that '{topic}' helps solve?",
            verification_notice=VERIFICATION_NOTICE,
            related_quiz_topic_id=None,
        )

    return TutorExplanationResponse(
        topic=topic,
        subject=subject,
        language=language,
        mode="demo",
        mode_label=f"{mode_label} — Starter Catalog-க்கு வெளியேயான தலைப்பு",
        provider_used="prepared_demo_catalog",
        simple_definition=(
            f"இப்போது backend-இல் Live AI API key configure செய்யப்படவில்லை. எனவே '{topic}' ({subject}) தலைப்புக்கு "
            "தவறான தகவலைக் கொடுக்காமல், நேர்மையான Demo Mode study structure இங்கே காட்டப்படுகிறது."
        ),
        why_important=(
            "எந்தவொரு engineering topic-ஐயும் definition, ஏன் தேவை, steps, practical example, மற்றும் common mistake "
            "என பிரித்துப் படித்தால் exam-இல் மறக்காமல் எழுதலாம்."
        ),
        step_by_step=[
            f"Step 1 — Core Purpose: {subject}-இல் '{topic}' எந்தப் பிரச்சனையைத் தீர்க்கிறது எனப் பாருங்கள்.",
            "Step 2 — Mechanism: இது உள்ளே எப்படி step-by-step வேலை செய்கிறது (Input -> Process -> Output) எனக் குறிப்பு எடுங்கள்.",
            "Step 3 — Live AI or Starter Topics: முழு Tamil+English விளக்கத்திற்கு Engineering Concepts-இல் Process Scheduling / DBMS / TCP topics-ஐ முயற்சிக்கவும், அல்லது .env-இல் API key சேர்க்கவும்.",
        ],
        practical_example=(
            "உதாரணமாக Process Scheduling அல்லது Database Normalization topics-ஐ select செய்தால், முழு prepared Tamil-English "
            "உதாரணம் மற்றும் interactive Practice Quiz உடனே கிடைக்கும்."
        ),
        important_terms=[
            {"term": topic, "meaning": f"{subject} பாடத்தில் நீங்கள் கேட்ட தலைப்பு; textbook definition-உடன் ஒப்பிட்டுப் பார்க்கவும்."},
            {"term": "Demo Mode (Offline)", "meaning": "API key இல்லாதபோது நேர்மையாகக் காட்டப்படும் offline study guide."},
        ],
        common_misunderstanding=(
            "Live AI இல்லாதபோது KattralBridge போலி விடைகளை உருவாக்காது—உண்மையான AI பதில் பெற backend .env file-இல் "
            "provider key அமைக்கவும்."
        ),
        short_recap=f"'{topic}' தலைப்பை 8 பகுதிகளாகப் பிரித்துப் படியுங்கள் அல்லது starter engineering concepts-ஐ திறந்து பயிற்சி செய்யுங்கள்.",
        suggested_practice_question=f"'{topic}' கருத்தின் முக்கிய பயன்பாடு (application) என்ன?",
        verification_notice=VERIFICATION_NOTICE,
        related_quiz_topic_id=None,
    )


CONTROLLED_QUIZ_BANK: list[dict[str, Any]] = [
    {
        "id": "os-ps-1",
        "topic_id": "os-process-scheduling",
        "subject": "Operating Systems",
        "topic": "Process Scheduling",
        "type": "mcq",
        "difficulty": "Beginner",
        "prompt": "Which CPU scheduling algorithm assigns each process a fixed time slice (time quantum) in cyclic order?",
        "options": [
            "First-Come, First-Served (FCFS)",
            "Round Robin (RR)",
            "Non-Preemptive Shortest Job First (SJF)",
            "Last-In, First-Out (LIFO)",
        ],
        "correct_index": 1,
        "explanation": "Round Robin cycles through the Ready Queue giving every process an equal time quantum. If unfinished, the process returns to the end of the Ready Queue.",
        "misconception_note": "FCFS runs one process completely until it blocks or exits—it never rotates processes using a time slice.",
    },
    {
        "id": "os-ps-2",
        "topic_id": "os-process-scheduling",
        "subject": "Operating Systems",
        "topic": "Process Scheduling",
        "type": "mcq",
        "difficulty": "Intermediate",
        "prompt": "During a context switch, where does the Operating System save the paused process's CPU registers and Program Counter?",
        "options": [
            "Process Control Block (PCB)",
            "DNS Cache",
            "BIOS Boot Sector",
            "User Source File",
        ],
        "correct_index": 0,
        "explanation": "Each process has a Process Control Block (PCB) in kernel memory storing its state, Program Counter, and CPU registers so execution can resume cleanly later.",
        "misconception_note": "A context switch does not discard register values or store them in application source code.",
    },
    {
        "id": "os-ps-3",
        "topic_id": "os-process-scheduling",
        "subject": "Operating Systems",
        "topic": "Process Scheduling",
        "type": "true_false",
        "difficulty": "Beginner",
        "prompt": "True or False: In Non-Preemptive scheduling, the OS forcibly interrupts a running process as soon as its time slice expires.",
        "options": ["True", "False"],
        "correct_index": 1,
        "explanation": "False. Only Preemptive scheduling forcibly takes the CPU away mid-execution. Non-Preemptive scheduling waits until the process terminates or voluntarily enters a waiting state.",
        "misconception_note": "Preemptive = OS can interrupt; Non-Preemptive = process keeps CPU until finish or I/O wait.",
    },
    {
        "id": "dbms-norm-1",
        "topic_id": "dbms-normalization",
        "subject": "Database Management Systems",
        "topic": "Database Normalization",
        "type": "mcq",
        "difficulty": "Beginner",
        "prompt": "Which normal form ensures that every table cell holds a single atomic value with no repeating groups?",
        "options": [
            "First Normal Form (1NF)",
            "Second Normal Form (2NF)",
            "Third Normal Form (3NF)",
            "Boyce-Codd Normal Form (BCNF)",
        ],
        "correct_index": 0,
        "explanation": "1NF requires atomic column values—for instance, storing multiple phone numbers in separate rows rather than comma-separated text in one cell.",
        "misconception_note": "2NF and 3NF address key dependencies, which only make sense after 1NF atomicity is satisfied.",
    },
    {
        "id": "dbms-norm-2",
        "topic_id": "dbms-normalization",
        "subject": "Database Management Systems",
        "topic": "Database Normalization",
        "type": "true_false",
        "difficulty": "Intermediate",
        "prompt": "True or False: Eliminating transitive dependencies where one non-key column determines another non-key column is the main goal of 3NF.",
        "options": ["True", "False"],
        "correct_index": 0,
        "explanation": "True. Third Normal Form (3NF) removes transitive functional dependencies between non-key attributes.",
        "misconception_note": "Partial dependencies on part of a composite key belong to 2NF; transitive dependencies belong to 3NF.",
    },
    {
        "id": "cn-tcp-1",
        "topic_id": "cn-tcp-handshake",
        "subject": "Computer Networks",
        "topic": "TCP 3-Way Handshake",
        "type": "mcq",
        "difficulty": "Beginner",
        "prompt": "If a client sends a SYN segment with sequence number x = 500, what acknowledgment number does the server send back in SYN-ACK?",
        "options": ["500", "501", "499", "0"],
        "correct_index": 1,
        "explanation": "TCP acknowledgment numbers specify the next expected sequence number, so a SYN consuming 1 sequence position is acknowledged as x + 1 = 501.",
        "misconception_note": "Acknowledging 500 would imply the server has not yet received byte/SYN 500.",
    },
    {
        "id": "toc-fa-1",
        "topic_id": "toc-finite-automata",
        "subject": "Theory of Computation",
        "topic": "DFA vs NFA",
        "type": "true_false",
        "difficulty": "Intermediate",
        "prompt": "True or False: An NFA can recognize strictly more formal languages than a DFA.",
        "options": ["True", "False"],
        "correct_index": 1,
        "explanation": "False. Every NFA can be converted into an equivalent DFA using subset construction; both models recognize the exact same class of Regular Languages.",
        "misconception_note": "NFA diagrams are often smaller and easier to draw, which misleads learners into thinking they have greater expressive power.",
    },
    {
        "id": "toc-fa-2",
        "topic_id": "toc-finite-automata",
        "subject": "Theory of Computation",
        "topic": "DFA vs NFA",
        "type": "mcq",
        "difficulty": "Beginner",
        "prompt": "What distinguishes a Deterministic Finite Automaton (DFA) from an NFA?",
        "options": [
            "Every (state, input symbol) pair in a DFA has exactly one deterministic next state and no epsilon transitions",
            "A DFA uses an infinite tape like a Turing machine",
            "A DFA rejects strings containing digits",
            "A DFA can only be written in Python",
        ],
        "correct_index": 0,
        "explanation": "In a DFA, each state has one unique transition per symbol in the alphabet, with zero epsilon moves.",
        "misconception_note": "Only Pushdown Automata add a stack and Turing Machines add an infinite tape; DFAs stay finite-state.",
    },
    {
        "id": "cn-tcp-2",
        "topic_id": "cn-tcp-handshake",
        "subject": "Computer Networks",
        "topic": "TCP 3-Way Handshake",
        "type": "true_false",
        "difficulty": "Beginner",
        "prompt": "True or False: After sending the initial SYN packet, both endpoints immediately enter ESTABLISHED without a SYN-ACK.",
        "options": ["True", "False"],
        "correct_index": 1,
        "explanation": "False. Both sides must exchange SYN, SYN-ACK, and ACK so both Client and Server confirm sequence numbers before reaching ESTABLISHED.",
        "misconception_note": "Skipping SYN-ACK would leave the client unsure whether its initial sequence number reached the server.",
    },
    {
        "id": "aiml-gd-1",
        "topic_id": "aiml-gradient-descent",
        "subject": "Artificial Intelligence and Machine Learning",
        "topic": "Gradient Descent",
        "type": "mcq",
        "difficulty": "Beginner",
        "prompt": "Why does Gradient Descent subtract the scaled gradient (w = w - alpha * gradient) instead of adding it?",
        "options": [
            "Because the gradient points uphill toward maximum loss, and we want to move downhill to minimize loss",
            "Because weights must always be negative numbers",
            "To double the dataset size each epoch",
            "Because addition cannot be computed on matrices",
        ],
        "correct_index": 0,
        "explanation": "The gradient points in the direction of steepest ascent (higher error). Moving in the opposite direction reduces the loss function toward a minimum.",
        "misconception_note": "Adding the gradient performs gradient ascent (maximizing the objective), which worsens error when minimizing loss.",
    },
    {
        "id": "aiml-gd-2",
        "topic_id": "aiml-gradient-descent",
        "subject": "Artificial Intelligence and Machine Learning",
        "topic": "Gradient Descent",
        "type": "mcq",
        "difficulty": "Intermediate",
        "prompt": "What usually happens if the learning rate (alpha) in Gradient Descent is set much too large?",
        "options": [
            "Weight updates overshoot the minimum and loss can oscillate wildly or diverge",
            "Training immediately converges to exact zero loss in 1 step",
            "Overfitting disappears completely",
            "Training data deletes itself",
        ],
        "correct_index": 0,
        "explanation": "An oversized learning rate jumps past the valley floor to higher error on the opposite side, preventing smooth convergence.",
        "misconception_note": "Larger steps do not guarantee faster convergence; tuning learning rate balances speed and stability.",
    },
]


def get_controlled_questions(subject: str, topic: str, count: int = 3) -> list[QuizQuestionSchema]:
    """Select relevant questions from the controlled dataset without randomizing answers."""
    topic_key = _match_topic_key(topic, subject)
    matched = [
        QuizQuestionSchema(**q)
        for q in CONTROLLED_QUIZ_BANK
        if (topic_key and q["topic_id"] == topic_key)
        or q["subject"].lower() == subject.strip().lower()
        or topic.strip().lower() in q["topic"].lower()
    ]
    if not matched:
        matched = [QuizQuestionSchema(**q) for q in CONTROLLED_QUIZ_BANK[:count]]
    return matched[:count]


def find_controlled_question_by_id(question_id: str) -> QuizQuestionSchema | None:
    """Lookup a controlled quiz item by ID for deterministic server-side grading."""
    for item in CONTROLLED_QUIZ_BANK:
        if item["id"] == question_id:
            return QuizQuestionSchema(**item)
    return None
