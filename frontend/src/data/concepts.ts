import type { EngineeringConcept } from '../types/learning';

export const ENGINEERING_SUBJECTS = [
  'Operating Systems',
  'Database Management Systems',
  'Computer Networks',
  'Theory of Computation',
  'Artificial Intelligence and Machine Learning',
] as const;

export const STARTER_CONCEPTS: EngineeringConcept[] = [
  {
    id: 'os-process-scheduling',
    topic: 'Process Scheduling',
    subject: 'Operating Systems',
    difficulty: 'Beginner',
    shortDescription:
      'How an Operating System selects ready processes for CPU execution using policies like FCFS, SJF, and Round Robin.',
    keyTerms: ['Ready Queue', 'PCB', 'Context Switch', 'Time Quantum', 'Turnaround Time'],
    explanation:
      'Because a single CPU core executes one instruction stream at a time, the Short-Term Scheduler picks which ready process runs next. Preemptive policies such as Round Robin share CPU time fairly across interactive tasks.',
    tamilSummary:
      'RAM-இல் காத்திருக்கும் பல programs-க்கு நியாயமாகவும் வேகமாகவும் CPU நேரத்தைப் பிரித்துக் கொடுக்கும் OS முறைதான் Process Scheduling.',
    relatedConcepts: ['Process States', 'Deadlocks', 'CPU Context Switching'],
    practiceQuestion:
      'Which scheduling policy rotates ready processes with a fixed small time slice called a time quantum?',
    quizTopicId: 'os-process-scheduling',
  },
  {
    id: 'os-virtual-memory',
    topic: 'Virtual Memory & Paging',
    subject: 'Operating Systems',
    difficulty: 'Intermediate',
    shortDescription:
      'Separating logical program addresses from physical RAM frames so multiple apps run isolated and safely.',
    keyTerms: ['Page', 'Frame', 'Page Table', 'Page Fault', 'TLB'],
    explanation:
      'Virtual memory divides programs into fixed-size pages and maps them through a Page Table to physical memory frames. Only active pages stay in RAM, letting systems run larger workloads safely.',
    tamilSummary:
      'Program-கள் பார்க்கும் logical memory-யை physical RAM frames உடன் Page Table மூலம் இணைக்கும் பாதுகாப்பு மற்றும் memory-சேமிப்பு முறை.',
    relatedConcepts: ['Thrashing', 'TLB Caching', 'Segmentation'],
    practiceQuestion: 'What happens when a process accesses a page currently not loaded in physical RAM?',
    quizTopicId: 'os-process-scheduling',
  },
  {
    id: 'dbms-normalization',
    topic: 'Database Normalization (1NF, 2NF, 3NF)',
    subject: 'Database Management Systems',
    difficulty: 'Beginner',
    shortDescription:
      'Structuring relational tables cleanly to reduce redundant storage and eliminate insert, update, and delete anomalies.',
    keyTerms: ['1NF Atomicity', 'Functional Dependency', 'Partial Dependency', 'Transitive Dependency'],
    explanation:
      'Normalization refines table schemas step by step: 1NF enforces single atomic cell values, 2NF removes partial key dependencies, and 3NF removes transitive dependencies between non-key columns.',
    tamilSummary:
      'Database tables-இல் ஒரே தகவல் பல இடங்களில் repeat ஆகாமல் clean-ஆக பிரித்து update anomalies-ஐத் தடுக்கும் வடிவமைப்பு முறை.',
    relatedConcepts: ['BCNF', 'Primary & Foreign Keys', 'Entity-Relationship Modeling'],
    practiceQuestion: 'Which normal form forbids one non-key column from depending on another non-key column?',
    quizTopicId: 'dbms-normalization',
  },
  {
    id: 'dbms-acid-transactions',
    topic: 'ACID Properties in Transactions',
    subject: 'Database Management Systems',
    difficulty: 'Intermediate',
    shortDescription:
      'Four reliability guarantees—Atomicity, Consistency, Isolation, Durability—keeping concurrent database writes safe.',
    keyTerms: ['Atomicity', 'Consistency', 'Isolation', 'Durability', 'Write-Ahead Log'],
    explanation:
      'When transferring funds or enrolling students, ACID ensures either all SQL steps commit completely or none take effect, leaving valid state even after power loss.',
    tamilSummary:
      'Bank transfer போன்ற transaction-கள் பாதி வழியில் நின்றாலும் data கெட்டுப்போகாமல் பாதுகாக்கும் நான்கு அடிப்படை உத்தரவாதங்கள்.',
    relatedConcepts: ['Two-Phase Locking', 'Concurrency Control', 'Deadlock Recovery'],
    practiceQuestion: 'Which ACID property guarantees that committed changes survive a system crash?',
    quizTopicId: 'dbms-normalization',
  },
  {
    id: 'cn-tcp-handshake',
    topic: 'TCP 3-Way Handshake',
    subject: 'Computer Networks',
    difficulty: 'Beginner',
    shortDescription:
      'How a client and server synchronize initial sequence numbers using SYN, SYN-ACK, and ACK before data transfer.',
    keyTerms: ['SYN Flag', 'ACK Flag', 'Initial Sequence Number', 'ESTABLISHED State'],
    explanation:
      'Before reliable HTTP or SSH data travels over TCP, both endpoints confirm bidirectional reachability and agree on initial byte counters across three lightweight control packets.',
    tamilSummary:
      'Data அனுப்பும் முன் Client-உம் Server-உம் SYN -> SYN-ACK -> ACK மூலம் தயார் நிலையை உறுதி செய்யும் 3-படி உரையாடல்.',
    relatedConcepts: ['TCP vs UDP', 'Congestion Control', 'Flow Control Window'],
    practiceQuestion: 'If a client sends SYN with sequence number 500, what ACK number does the server return?',
    quizTopicId: 'cn-tcp-handshake',
  },
  {
    id: 'toc-finite-automata',
    topic: 'DFA vs NFA (Finite Automata)',
    subject: 'Theory of Computation',
    difficulty: 'Intermediate',
    shortDescription:
      'Comparing deterministic and nondeterministic state machines and understanding why both accept Regular Languages.',
    keyTerms: ['Deterministic Transition', 'Epsilon Move', 'Subset Construction', 'Regular Language'],
    explanation:
      'A DFA enforces one exact next state for every (state, input) pair, making execution fast. An NFA permits branching or epsilon jumps, yet subset construction proves both accept identical language sets.',
    tamilSummary:
      'ஒரே input-க்கு single path கொண்ட DFA-வும் multi-path கொண்ட NFA-வும் ஒரே Regular Languages-ஐத் தான் அங்கீகரிக்கின்றன.',
    relatedConcepts: ['Regular Expressions', 'Pumping Lemma', 'Context-Free Grammars'],
    practiceQuestion: 'True or False: NFAs recognize a strictly larger class of languages than DFAs.',
    quizTopicId: 'toc-finite-automata',
  },
  {
    id: 'aiml-gradient-descent',
    topic: 'Gradient Descent Optimization',
    subject: 'Artificial Intelligence and Machine Learning',
    difficulty: 'Beginner',
    shortDescription:
      'Iteratively adjusting model parameters downhill along the negative loss gradient scaled by the learning rate.',
    keyTerms: ['Loss Function', 'Gradient', 'Learning Rate (alpha)', 'Convergence'],
    explanation:
      'To reduce prediction error, Gradient Descent computes how sensitive the loss is to each weight and shifts weights opposite to the slope so error decreases steadily.',
    tamilSummary:
      'Model செய்யும் தவறை (Loss) குறைக்க, சரிவுக்கு எதிர் திசையில் weights-ஐ step-by-step update செய்யும் ML optimization முறை.',
    relatedConcepts: ['Stochastic Gradient Descent', 'Backpropagation', 'Overfitting'],
    practiceQuestion: 'Why do we subtract rather than add the gradient during parameter updates?',
    quizTopicId: 'aiml-gradient-descent',
  },
];
