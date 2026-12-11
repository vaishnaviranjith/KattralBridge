import type { QuizQuestion } from '../types/learning';

export const CONTROLLED_QUIZZES: QuizQuestion[] = [
  {
    id: 'os-ps-1',
    topic_id: 'os-process-scheduling',
    subject: 'Operating Systems',
    topic: 'Process Scheduling',
    type: 'mcq',
    difficulty: 'Beginner',
    prompt:
      'Which CPU scheduling algorithm assigns each ready process a fixed small time slice (time quantum) in cyclic order?',
    options: [
      'First-Come, First-Served (FCFS)',
      'Round Robin (RR)',
      'Non-Preemptive Shortest Job First (SJF)',
      'Last-In, First-Out (LIFO)',
    ],
    correct_index: 1,
    explanation:
      'Round Robin cycles through the Ready Queue giving each process one equal time quantum. If unfinished, the process returns to the end of the Ready Queue.',
    misconception_note:
      'FCFS runs one process until completion or I/O wait; it never rotates processes using a time slice.',
  },
  {
    id: 'os-ps-2',
    topic_id: 'os-process-scheduling',
    subject: 'Operating Systems',
    topic: 'Process Scheduling',
    type: 'mcq',
    difficulty: 'Intermediate',
    prompt:
      'During a context switch, where does the Operating System save the paused process’s CPU registers and Program Counter?',
    options: [
      'Process Control Block (PCB)',
      'DNS Cache',
      'BIOS Boot Sector',
      'User Source File',
    ],
    correct_index: 0,
    explanation:
      'Every active process has a kernel Process Control Block (PCB) storing its state, Program Counter, and register snapshot so execution resumes accurately.',
    misconception_note:
      'Register states live inside the kernel PCB structure, not in user source files or network caches.',
  },
  {
    id: 'os-ps-3',
    topic_id: 'os-process-scheduling',
    subject: 'Operating Systems',
    topic: 'Process Scheduling',
    type: 'true_false',
    difficulty: 'Beginner',
    prompt:
      'True or False: In Non-Preemptive scheduling, the OS forcibly pauses a running process as soon as a fixed timer tick expires.',
    options: ['True', 'False'],
    correct_index: 1,
    explanation:
      'False. Preemptive scheduling can interrupt mid-execution; Non-Preemptive scheduling lets a process keep the CPU until it finishes or blocks for I/O.',
    misconception_note:
      'Remember: Preemptive = OS may interrupt early; Non-Preemptive = process yields voluntarily or completes.',
  },
  {
    id: 'dbms-norm-1',
    topic_id: 'dbms-normalization',
    subject: 'Database Management Systems',
    topic: 'Database Normalization (1NF, 2NF, 3NF)',
    type: 'mcq',
    difficulty: 'Beginner',
    prompt:
      'Which normal form ensures that every column in a table holds a single atomic value with no repeating groups?',
    options: [
      'First Normal Form (1NF)',
      'Second Normal Form (2NF)',
      'Third Normal Form (3NF)',
      'Boyce-Codd Normal Form (BCNF)',
    ],
    correct_index: 0,
    explanation:
      '1NF enforces atomicity—each column value should represent one indivisible datum rather than comma-separated lists.',
    misconception_note:
      '2NF and 3NF analyze key dependencies, which require 1NF atomicity first.',
  },
  {
    id: 'dbms-norm-2',
    topic_id: 'dbms-normalization',
    subject: 'Database Management Systems',
    topic: 'Database Normalization (1NF, 2NF, 3NF)',
    type: 'true_false',
    difficulty: 'Intermediate',
    prompt:
      'True or False: Removing transitive dependencies where a non-key column determines another non-key column is the primary rule of 3NF.',
    options: ['True', 'False'],
    correct_index: 0,
    explanation:
      'True. Third Normal Form (3NF) removes transitive functional dependencies among non-key attributes.',
    misconception_note:
      'Partial dependencies on part of a composite key are resolved in 2NF; transitive dependencies are resolved in 3NF.',
  },
  {
    id: 'cn-tcp-1',
    topic_id: 'cn-tcp-handshake',
    subject: 'Computer Networks',
    topic: 'TCP 3-Way Handshake',
    type: 'mcq',
    difficulty: 'Beginner',
    prompt:
      'If a client sends a TCP SYN segment with sequence number x = 500, what acknowledgment number does the server send in SYN-ACK?',
    options: ['500', '501', '499', '0'],
    correct_index: 1,
    explanation:
      'TCP ACK fields report the next expected sequence number, so receiving SYN (500) produces ACK = 501.',
    misconception_note:
      'Returning ACK = 500 would indicate the server is still waiting for byte/SYN 500.',
  },
  {
    id: 'cn-tcp-2',
    topic_id: 'cn-tcp-handshake',
    subject: 'Computer Networks',
    topic: 'TCP 3-Way Handshake',
    type: 'true_false',
    difficulty: 'Beginner',
    prompt:
      'True or False: After sending the initial SYN packet, both client and server immediately enter ESTABLISHED without a SYN-ACK.',
    options: ['True', 'False'],
    correct_index: 1,
    explanation:
      'False. TCP requires SYN, SYN-ACK, and ACK so both peers synchronize sequence numbers and verify bidirectional reachability.',
    misconception_note:
      'Without SYN-ACK, the client cannot verify that the server received its sequence number.',
  },
  {
    id: 'toc-fa-1',
    topic_id: 'toc-finite-automata',
    subject: 'Theory of Computation',
    topic: 'DFA vs NFA (Finite Automata)',
    type: 'true_false',
    difficulty: 'Intermediate',
    prompt:
      'True or False: A Nondeterministic Finite Automaton (NFA) recognizes strictly more languages than a Deterministic Finite Automaton (DFA).',
    options: ['True', 'False'],
    correct_index: 1,
    explanation:
      'False. Subset construction converts any NFA into an equivalent DFA; both recognize exactly the class of Regular Languages.',
    misconception_note:
      'NFA diagrams can be more compact, which does not change the set of languages they accept.',
  },
  {
    id: 'toc-fa-2',
    topic_id: 'toc-finite-automata',
    subject: 'Theory of Computation',
    topic: 'DFA vs NFA (Finite Automata)',
    type: 'mcq',
    difficulty: 'Beginner',
    prompt: 'What defines a Deterministic Finite Automaton (DFA) compared to an NFA?',
    options: [
      'Every (state, symbol) pair leads to exactly one next state with no epsilon moves',
      'A DFA uses an unbounded memory tape',
      'A DFA can only process numbers',
      'A DFA skips input symbols randomly',
    ],
    correct_index: 0,
    explanation:
      'Deterministic means exactly one defined next state per input symbol from every state, with zero epsilon jumps.',
    misconception_note:
      'DFAs have finite states and no stack or tape memory.',
  },
  {
    id: 'aiml-gd-1',
    topic_id: 'aiml-gradient-descent',
    subject: 'Artificial Intelligence and Machine Learning',
    topic: 'Gradient Descent Optimization',
    type: 'mcq',
    difficulty: 'Beginner',
    prompt:
      'Why does Gradient Descent update weights using w = w - alpha * gradient (subtracting rather than adding)?',
    options: [
      'Because the gradient points toward steepest error increase, so subtracting moves downhill to lower loss',
      'Because neural network weights must stay negative',
      'To multiply dataset size during every epoch',
      'Because computers cannot add floating-point vectors',
    ],
    correct_index: 0,
    explanation:
      'The gradient points uphill (maximum increase in loss). Subtracting a scaled fraction steps downhill to reduce error.',
    misconception_note:
      'Adding the gradient performs gradient ascent, which increases loss instead of minimizing it.',
  },
  {
    id: 'aiml-gd-2',
    topic_id: 'aiml-gradient-descent',
    subject: 'Artificial Intelligence and Machine Learning',
    topic: 'Gradient Descent Optimization',
    type: 'mcq',
    difficulty: 'Intermediate',
    prompt:
      'What happens when the learning rate (alpha) in Gradient Descent is set much too large?',
    options: [
      'Updates can overshoot the minimum valley, causing loss to oscillate or diverge',
      'Training always reaches zero loss in one iteration',
      'Gradient calculation stops using partial derivatives',
      'The dataset doubles in accuracy automatically',
    ],
    correct_index: 0,
    explanation:
      'Oversized steps jump across the minimum rather than settling downward, leading to unstable divergence.',
    misconception_note:
      'Bigger step sizes do not equate to better convergence; learning rate needs balanced tuning.',
  },
];

export function selectQuestionsForTopic(topicIdOrName: string, subject?: string): QuizQuestion[] {
  const needle = topicIdOrName.trim().toLowerCase();
  if (!needle || needle === 'all') {
    return CONTROLLED_QUIZZES;
  }
  const byTopic = CONTROLLED_QUIZZES.filter(
    (q) =>
      q.topic_id.toLowerCase() === needle ||
      q.topic.toLowerCase().includes(needle)
  );
  if (byTopic.length > 0) {
    return byTopic;
  }
  if (subject) {
    const subjLower = subject.trim().toLowerCase();
    const bySubject = CONTROLLED_QUIZZES.filter((q) => q.subject.toLowerCase() === subjLower);
    if (bySubject.length > 0) {
      return bySubject;
    }
  }
  return CONTROLLED_QUIZZES;
}
