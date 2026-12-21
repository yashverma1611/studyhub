export const CURATED_REVISION = {
  "nbca101:0": {
    "pyq": [
      [
        "List the five generations of computers with their core switching technology.",
        "1st Gen: Vacuum Tubes; 2nd Gen: Transistors; 3rd Gen: Integrated Circuits (ICs); 4th Gen: Microprocessors (VLSI); 5th Gen: ULSI & AI-driven parallel systems."
      ],
      [
        "Draw/explain the block diagram of a digital computer.",
        "Consists of Input Unit, Memory Unit (Primary & Secondary), Central Processing Unit (ALU + Control Unit), and Output Unit interconnected via data, address, and control buses."
      ]
    ],
    "important": [
      [
        "Differentiate between Primary Memory (RAM/ROM) and Secondary Storage.",
        "Primary memory is fast, directly addressable by CPU, and mostly volatile (RAM); secondary memory (SSD/HDD) is non-volatile, slower, higher capacity, and used for persistent storage."
      ]
    ]
  },
  "nbca101:1": {
    "pyq": [
      [
        "Compare SRAM and DRAM, and explain BIOS vs CMOS.",
        "SRAM uses flip-flops (faster, used in cache); DRAM uses capacitors requiring periodic refresh (main RAM). BIOS stores boot firmware in ROM/Flash; CMOS stores system configuration powered by a coin-cell battery."
      ]
    ],
    "important": [
      [
        "What are system buses and add-on cards?",
        "Buses (Data, Address, Control) transfer signals between CPU, memory, and I/O; add-on cards plug into motherboard expansion slots to add GPU, audio, or network hardware."
      ]
    ]
  },
  "nbca102:0": {
    "pyq": [
      [
        "Explain unary, binary, ternary, and bitwise operators in C.",
        "Unary acts on 1 operand (++, --, !); binary on 2 (+, -, ==); ternary (?:) selects between two expressions; bitwise (&, |, ^, ~, <<, >>) manipulates individual bits."
      ],
      [
        "Differentiate between keywords and identifiers in C.",
        "Keywords are 32 reserved words with fixed meanings (int, while, return). Identifiers are user-defined names for variables/functions starting with letter or underscore."
      ]
    ],
    "important": [
      [
        "Distinguish between implicit type conversion and explicit typecasting in C.",
        "Implicit promotion widens types automatically (e.g., int to float in mixed arithmetic); explicit casting uses `(target_type)expr`."
      ]
    ]
  },
  "nbca102:1": {
    "pyq": [
      [
        "Explain operator precedence and associativity in C with an example.",
        "Precedence determines which operator evaluates first (e.g., * and / before + and -). Associativity resolves ties at the same precedence (e.g., assignment = is right-to-left, arithmetic + - is left-to-right)."
      ],
      [
        "Explain storage classes in C (auto, static, extern, register).",
        "auto: local stack lifetime; static: preserves value across function calls; extern: links global variables across files; register: requests CPU register storage for fast access."
      ]
    ],
    "important": [
      [
        "Outline the basic structure of a C program.",
        "Documentation comments -> Preprocessor directives (#include, #define) -> Global declarations -> main() function -> User-defined functions."
      ]
    ]
  },
  "nbca102:3": {
    "pyq": [
      [
        "Explain recursion in C and why a base case is mandatory.",
        "Recursion occurs when a function calls itself directly or indirectly. Without a reachable base case, calls continue until the call stack overflows."
      ],
      [
        "How is a sparse matrix represented efficiently using arrays?",
        "Most elements are zero, so a 3-tuple representation stores only `(row, column, value)` for non-zero entries."
      ]
    ],
    "important": [
      [
        "Compare Call by Value and Call by Reference in C.",
        "Call by Value passes copies of values; Call by Reference passes pointers so the function modifies the caller's original variables."
      ]
    ]
  },
  "nbca102:4": {
    "pyq": [
      [
        "Distinguish between Structure and Union in C.",
        "In a struct, every member gets its own memory (total size >= sum of members). In a union, all members share the same memory block (size = largest member), storing one active member at a time."
      ],
      [
        "Differentiate between malloc() and calloc() in C.",
        "malloc(size) allocates a single uninitialized block of memory (garbage values). calloc(n, elem_size) allocates n contiguous blocks and zero-initializes every byte."
      ]
    ],
    "important": [
      [
        "Why must free() always follow dynamic allocation?",
        "To release heap memory back to the OS and prevent memory leaks; afterward set the pointer to NULL to avoid dangling pointers."
      ]
    ]
  },
  "nbca103:3": {
    "pyq": [
      [
        "Compare SMTP, POP3, and IMAP4 email protocols.",
        "SMTP pushes outgoing mail between clients and servers; POP3 downloads and usually removes mail onto one device; IMAP4 syncs folders across multiple devices on the mail server."
      ]
    ],
    "important": [
      [
        "Explain the structure of an email message.",
        "Consists of Envelope/Header (From, To, Subject, Date, MIME headers), Body (plain text/HTML), and MIME-encoded Attachments."
      ]
    ]
  },
  "nbca103:4": {
    "pyq": [
      [
        "Compare MIS, DSS, and ERP in business information systems.",
        "MIS generates periodic operational/tactical reports; DSS aids semi-structured managerial decisions with models; ERP integrates core finance, HR, manufacturing, and supply-chain data in one platform."
      ]
    ],
    "important": [
      [
        "Distinguish between SCM and CRM.",
        "SCM optimizes upstream procurement, inventory, and supplier logistics; CRM manages customer interactions, sales pipelines, and support."
      ]
    ]
  },
  "nbca201:0": {
    "pyq": [
      [
        "Calculate address formulas for 1D and Row-Major/Column-Major 2D arrays.",
        "1D: Base + w*(i - LB). 2D Row-Major: Base + w * [(i - LR)*Cols + (j - LC)]. Column-Major: Base + w * [(j - LC)*Rows + (i - LR)]."
      ],
      [
        "Compare Singly Linked List and Doubly Linked List.",
        "Singly linked list nodes hold data + 1 next pointer (forward traversal only); Doubly linked list nodes hold prev + data + next allowing bidirectional traversal and O(1) deletion with a node pointer."
      ]
    ],
    "important": [
      [
        "Define an Abstract Data Type (ADT).",
        "A mathematical specification of data values and allowed operations (e.g., Stack push/pop) independent of concrete array or pointer implementation."
      ]
    ]
  },
  "nbca201:1": {
    "pyq": [
      [
        "Compare Stack and Queue with real-world applications.",
        "Stack follows LIFO (undo, expression evaluation, recursion call stack). Queue follows FIFO (CPU scheduling, printer spooling, BFS traversal)."
      ],
      [
        "Why is Circular Queue preferred over Linear Queue in array implementation?",
        "Linear queue suffers from false overflow when rear reaches MAX-1 even if front slots are freed; circular queue wraps indices using (index + 1) % MAX."
      ]
    ],
    "important": [
      [
        "Outline Infix to Postfix conversion using a stack.",
        "Operands go directly to output; '(' pushes to stack; ')' pops until '('; operators pop higher/equal precedence operators before pushing."
      ]
    ]
  },
  "nbca201:2": {
    "pyq": [
      [
        "Differentiate between Binary Tree, Binary Search Tree (BST), and Complete Binary Tree.",
        "Binary tree allows <=2 children per node; BST enforces left < root < right; Complete binary tree fills every level completely except possibly the last filled left-to-right."
      ],
      [
        "What are In-order, Pre-order, and Post-order traversals?",
        "In-order (L-Root-R) yields sorted order in a BST; Pre-order (Root-L-R) copies tree structure; Post-order (L-R-Root) deletes nodes safely."
      ]
    ],
    "important": [
      [
        "How do you reconstruct a unique Binary Tree from traversals?",
        "You need In-order plus either Pre-order or Post-order: Pre-order/Post-order identifies the root, and In-order splits left and right subtrees."
      ]
    ]
  },
  "nbca202:0": {
    "pyq": [
      [
        "Compare File System vs DBMS and explain Data Independence.",
        "DBMS eliminates redundancy/inconsistency, enforces integrity & concurrency, and provides crash recovery. Logical independence shields external views from conceptual changes; physical independence shields schema from storage changes."
      ]
    ],
    "important": [
      [
        "Distinguish between Database Schema and Instance.",
        "Schema is the static structural design of tables/constraints; Instance is the actual snapshot of rows stored at a specific moment."
      ]
    ]
  },
  "nbca202:3": {
    "pyq": [
      [
        "Explain 1NF, 2NF, 3NF, and BCNF with anomalies they remove.",
        "1NF: atomic values; 2NF: no partial dependency on composite key; 3NF: no transitive dependency of non-prime attributes; BCNF: every determinant X in X->Y must be a superkey."
      ],
      [
        "Explain Conflict Serializability and Log-Based Recovery.",
        "A schedule is conflict serializable if its precedence graph has no cycles; log-based recovery uses write-ahead undo/redo logs and checkpoints after crashes."
      ]
    ],
    "important": [
      [
        "Why is lossless join decomposition essential?",
        "It ensures joining normalized tables back together reconstructs the exact original rows without spurious tuples."
      ]
    ]
  },
  "nbca203:1": {
    "pyq": [
      [
        "Compare FCFS, SJF, and Round Robin CPU scheduling algorithms.",
        "FCFS is simple/non-preemptive but causes convoy effect; SJF minimizes average waiting time (risks starvation); Round Robin uses a fixed time quantum for fair interactive response."
      ]
    ],
    "important": [
      [
        "What is turnaround time vs waiting time?",
        "Turnaround Time = Completion - Arrival. Waiting Time = Turnaround - Burst Time."
      ]
    ]
  },
  "nbca203:2": {
    "pyq": [
      [
        "State the four Coffman conditions necessary for a deadlock.",
        "1) Mutual Exclusion, 2) Hold and Wait, 3) No Preemption, 4) Circular Wait. Breaking any one condition prevents deadlock."
      ],
      [
        "Explain Banker's Algorithm in deadlock avoidance.",
        "Before granting a resource request, the OS checks if allocating it leaves the system in a safe state where every process can finish using Need <= Work."
      ]
    ],
    "important": [
      [
        "Differentiate between Binary Semaphore (Mutex) and Counting Semaphore.",
        "Binary semaphore takes 0 or 1 for mutual exclusion; counting semaphore tracks multiple identical resource instances."
      ]
    ]
  },
  "nbca203:3": {
    "pyq": [
      [
        "Differentiate between Internal and External Fragmentation.",
        "Internal fragmentation occurs inside fixed-size allocated blocks/pages when unused space remains. External fragmentation leaves small non-contiguous free holes between variable partitions."
      ],
      [
        "What is Belady's Anomaly and which page replacement algorithm exhibits it?",
        "Belady's Anomaly occurs when increasing page frames unexpectedly increases page faults. FIFO exhibits it; stack algorithms like LRU and Optimal never do."
      ]
    ],
    "important": [
      [
        "Explain Thrashing in virtual memory.",
        "Excessive paging where the CPU spends more time swapping pages between RAM and disk than executing instructions, usually solved via working-set control."
      ]
    ]
  },
  "nbca205:0": {
    "pyq": [
      [
        "State De Morgan's Theorems and K-Map simplification rules.",
        "(A·B)' = A' + B' and (A+B)' = A'·B'. K-Maps group adjacent 1s (SOP) or 0s (POS) in powers of 2 (1, 2, 4, 8, 16) using don't-care (X) cells to maximize group size."
      ]
    ],
    "important": [
      [
        "Why are NAND and NOR called universal gates?",
        "Any Boolean function or basic gate (AND, OR, NOT) can be constructed using only NAND gates or only NOR gates."
      ]
    ]
  },
  "nbca205:3": {
    "pyq": [
      [
        "Explain Booth's Algorithm and IEEE 754 floating-point format.",
        "Booth's algorithm multiplies signed 2's complement numbers by scanning bit pairs (01 add, 10 subtract, 00/11 shift). IEEE 754 single precision uses 1 sign bit, 8 exponent bits (bias 127), and 23 mantissa bits."
      ]
    ],
    "important": [
      [
        "Differentiate between Register Organization and Stack Organization.",
        "Register CPU stores operands in general-purpose registers (2/3-address instructions); Stack CPU uses top-of-stack implicitly (0-address push/pop instructions)."
      ]
    ]
  },
  "python:0": {
    "pyq": [
      [
        "Explain Python's programming cycle and why Python is called an interpreted, dynamically typed language.",
        "Code is written -> compiled to bytecode (.pyc) -> executed by the Python Virtual Machine (PVM). Types belong to objects at runtime rather than declared variables, enabling rapid edit-test-debug cycles."
      ],
      [
        "What is operator precedence in Python? Evaluate 2 + 3 * 2 ** 2 // 4.",
        "Precedence order (high to low): **, unary +/-, (*, /, //, %), (+, -), comparisons, not, and, or. Result: 2**2=4 -> 3*4=12 -> 12//4=3 -> 2+3=5."
      ]
    ],
    "important": [
      [
        "Distinguish between explicit and implicit type conversion in Python.",
        "Implicit conversion automatically promotes smaller types (e.g., int + float -> float). Explicit casting uses constructors like int(), float(), str(), bool()."
      ],
      [
        "Explain short-circuit evaluation in Python boolean expressions.",
        "In 'A and B', if A is False, B is not evaluated. In 'A or B', if A is True, B is skipped."
      ]
    ]
  },
  "python:1": {
    "pyq": [
      [
        "Compare List, Tuple, and Dictionary in Python with mutability and syntax.",
        "List [] is ordered, mutable, allows duplicates. Tuple () is ordered, immutable, faster/hashable if elements are immutable. Dictionary {} stores key-value pairs with unique hashable keys (insertion-ordered since Python 3.7)."
      ],
      [
        "Explain break, continue, and pass statements inside Python loops.",
        "break exits the loop immediately; continue skips the current iteration to the next cycle; pass is a null placeholder statement doing nothing."
      ]
    ],
    "important": [
      [
        "What is the difference between list.append(), list.extend(), and list.insert()?",
        "append(x) adds x as one element at the end; extend(iter) unpacks elements of an iterable onto the list; insert(i, x) places x at index i."
      ],
      [
        "Explain dictionary get() vs [] access.",
        "d[k] raises KeyError if k is missing, while d.get(k, default) safely returns None or the fallback default."
      ]
    ]
  },
  "python:2": {
    "pyq": [
      [
        "Explain string slicing syntax s[start:stop:step] with negative indexing examples.",
        "Extracts substring from start up to stop-1 stepping by step. s[::-1] reverses a string; s[-3:] gives the last 3 characters."
      ],
      [
        "Explain types of function arguments in Python (*args, **kwargs, default, keyword).",
        "Positional arguments match by order; keyword match by name; default arguments supply fallback values; *args captures extra positional items as tuple; **kwargs captures extra keyword pairs as dict."
      ]
    ],
    "important": [
      [
        "What is a lambda function and how does global vs local scope work?",
        "lambda args: expr defines an anonymous single-expression function (often with map/filter/sorted). Variables assigned inside a function are local unless declared with 'global'."
      ]
    ]
  },
  "python:3": {
    "pyq": [
      [
        "Explain Inheritance and Method Overriding in Python OOP.",
        "A child class inherits attributes/methods from a parent class (class Child(Parent):). Overriding redefines a parent method in the child; super().method() calls the parent version."
      ],
      [
        "How do you define and raise a custom exception in Python?",
        "Subclass Exception (class InvalidAgeError(Exception): pass), raise it with 'raise InvalidAgeError(...)', and handle with try/except/else/finally."
      ]
    ],
    "important": [
      [
        "How does Python implement data hiding and polymorphism?",
        "Prefixing attributes with __ triggers name mangling (_ClassName__attr) for encapsulation. Duck typing and method overriding achieve polymorphism across unrelated or inherited classes."
      ]
    ]
  },
  "python:4": {
    "pyq": [
      [
        "Compare Linear Search and Binary Search with time complexities.",
        "Linear Search scans sequentially in O(n) and works on unsorted lists. Binary Search divides a sorted list in half each step in O(log n)."
      ],
      [
        "Compare Insertion Sort, Selection Sort, and Merge Sort.",
        "Insertion & Selection Sort are O(n^2) worst-case in-place sorts (Insertion is O(n) on nearly sorted data). Merge Sort uses divide-and-conquer for guaranteed O(n log n) time and O(n) auxiliary space."
      ]
    ],
    "important": [
      [
        "Why is the 'with open(...) as f:' context manager recommended for files?",
        "It guarantees f.close() is called automatically even if an exception occurs inside the block, preventing file handle leaks."
      ]
    ]
  },
  "ca:0": {
    "pyq": [
      [
        "Differentiate between Computer Architecture and Computer Organization.",
        "Computer Architecture covers programmer-visible attributes (instruction set, addressing modes, bit widths). Computer Organization describes hardware implementation details (control signals, memory technology, interfaces)."
      ],
      [
        "Explain the role of ALU, Control Unit, and Registers.",
        "ALU performs arithmetic (+,-,*,/) and logical (AND, OR, NOT, shifts) operations; Control Unit generates timing/control signals to fetch and decode instructions; Registers provide ultra-fast temporary CPU storage."
      ]
    ],
    "important": [
      [
        "Describe the memory hierarchy from registers to secondary storage.",
        "Registers -> L1/L2/L3 Cache -> Main RAM -> SSD/HDD. Going down increases capacity and lowers cost/bit, while going up reduces access latency."
      ]
    ]
  },
  "ca:1": {
    "pyq": [
      [
        "Explain Flynn's classification of computer architectures.",
        "Classifies by instruction and data streams: SISD (traditional uniprocessor), SIMD (vector/GPU array), MISD (rare/fault-tolerant pipelines), MIMD (modern multicore/multiprocessor systems)."
      ],
      [
        "Compare RISC and CISC architectures.",
        "RISC uses small fixed-length instructions, load/store memory access, many registers, and single-cycle execution. CISC uses variable-length complex instructions, microcode, and memory-to-memory operations."
      ]
    ],
    "important": [
      [
        "Trace the instruction cycle (Fetch, Decode, Execute, Interrupt).",
        "PC sends address to MAR -> instruction read into MDR/IR -> PC increments -> CU decodes opcode -> effective address fetched -> ALU/CU executes -> check pending interrupts."
      ]
    ]
  },
  "ca:2": {
    "pyq": [
      [
        "State Amdahl's Law for parallel speed-up.",
        "Speedup S = 1 / ((1 - P) + P/N), where P is the parallelizable fraction and N is processor count. Serial fraction (1 - P) caps maximum achievable speedup."
      ],
      [
        "Compare static interconnection networks: Mesh, Hypercube, and Butterfly.",
        "Mesh connects neighbors in a 2D grid (degree 4); Hypercube of dimension d connects nodes differing in 1 bit (diameter d, degree d); Butterfly provides log2(N)-stage multistage routing."
      ]
    ],
    "important": [
      [
        "What is the PRAM model and its memory access variants?",
        "Parallel Random Access Machine models shared-memory parallel processors: EREW, CREW, ERCW, and CRCW based on concurrent read/write permissions."
      ]
    ]
  },
  "ca:3": {
    "pyq": [
      [
        "Explain pipeline hazards (Structural, Data, Control) and their resolution.",
        "Structural: hardware resource conflict (solved by duplicating units/stalling); Data: RAW/WAR/WAW dependencies (solved by operand forwarding & register renaming); Control: branch delays (solved by branch prediction & delayed branching)."
      ],
      [
        "What is a Reservation Table in pipeline scheduling?",
        "A 2D matrix mapping pipeline stages (rows) vs clock cycles (columns) used to find forbidden latencies and collision-free initiation intervals."
      ]
    ],
    "important": [
      [
        "Calculate ideal speedup of a k-stage pipeline.",
        "Ideal speedup approaches k as instruction count n grows large: S = (n * k) / (k + n - 1)."
      ]
    ]
  },
  "ca:4": {
    "pyq": [
      [
        "Compare Control-Flow, Data-Flow, and Demand-Driven program execution mechanisms.",
        "Control-Flow executes sequentially via program counter; Data-Flow executes an instruction as soon as its input operands are ready; Demand-Driven (lazy) evaluates expressions only when results are needed."
      ]
    ],
    "important": [
      [
        "Explain Grain Size and Grain Packing in multiprocessor scheduling.",
        "Grain size measures computation-to-communication ratio (fine, medium, coarse). Grain packing merges fine tasks into coarser grains to reduce synchronization overhead."
      ]
    ]
  },
  "se:0": {
    "pyq": [
      [
        "What is the Software Crisis and how do SDLC models address it?",
        "Software Crisis refers to projects running over budget, late, buggy, and hard to maintain as complexity grew. Structured SDLC models (Waterfall, Spiral, Agile) provide disciplined engineering phases."
      ],
      [
        "Compare Waterfall, Spiral, and Agile software development models.",
        "Waterfall is sequential/rigid for stable requirements; Spiral adds iterative risk analysis per cycle; Agile delivers working software in short sprints with continuous customer feedback."
      ]
    ],
    "important": [
      [
        "List key software quality attributes (McCall/ISO 9126).",
        "Functionality, Reliability, Usability, Efficiency, Maintainability, and Portability."
      ]
    ]
  },
  "se:1": {
    "pyq": [
      [
        "Differentiate between Verification and Validation.",
        "Verification checks 'Are we building the product right?' (reviews, static checks against specs). Validation checks 'Are we building the right product?' (executing software against user needs)."
      ],
      [
        "Compare ISO 9000 and SEI-CMM quality frameworks.",
        "ISO 9000 certifies general quality management processes (pass/fail); SEI-CMM (Levels 1–5: Initial, Repeatable, Defined, Managed, Optimizing) measures continuous software process maturity."
      ]
    ],
    "important": [
      [
        "What are the characteristics of a good SRS (IEEE 830) document?",
        "Correct, Unambiguous, Complete, Consistent, Ranked for importance, Verifiable, Modifiable, and Traceable."
      ]
    ]
  },
  "se:2": {
    "pyq": [
      [
        "Explain Coupling and Cohesion. Why is low coupling and high cohesion desired?",
        "Coupling measures interdependence between modules; Cohesion measures how tightly responsibilities inside one module belong together. Low coupling + high cohesion maximize maintainability and reuse."
      ],
      [
        "Explain McCabe's Cyclomatic Complexity V(G) formulas.",
        "V(G) = E - N + 2P (edges, nodes, connected components), or Predicate Nodes + 1, or number of enclosed regions + 1. Indicates minimum independent test paths."
      ]
    ],
    "important": [
      [
        "What do Function Point (FP) metrics measure?",
        "Software size independent of language using Inputs, Outputs, Inquiries, Internal Logical Files, and External Interfaces weighted by complexity."
      ]
    ]
  },
  "se:3": {
    "pyq": [
      [
        "Compare White Box (Structural) Testing and Black Box (Functional) Testing.",
        "White Box inspects internal code paths/branches/loops (statement/branch coverage). Black Box tests external inputs/outputs against specs (equivalence partitioning, boundary value analysis)."
      ],
      [
        "Distinguish between Alpha Testing and Beta Testing, and Test Drivers vs Stubs.",
        "Alpha is internal testing at developer site; Beta is external testing by real users. Drivers simulate missing callers (bottom-up); Stubs simulate missing callees (top-down)."
      ]
    ],
    "important": [
      [
        "Why is Regression Testing crucial?",
        "It verifies that recent bug fixes or new features have not broken existing working functionality."
      ]
    ]
  },
  "se:4": {
    "pyq": [
      [
        "List the 4 categories of Software Maintenance.",
        "Corrective (fix defects), Adaptive (new OS/environment), Perfective (new features/performance), and Preventive (refactoring for future maintainability)."
      ],
      [
        "Explain Basic COCOMO effort estimation formula.",
        "Effort E = a * (KLOC)^b person-months across Organic, Semi-Detached, and Embedded project modes."
      ]
    ],
    "important": [
      [
        "What is Reverse Engineering vs Re-engineering?",
        "Reverse engineering extracts design/specs from existing code; Re-engineering analyzes and restructures/upgrades the system into an improved form."
      ]
    ]
  },
  "acc:0": {
    "pyq": [
      [
        "State the Accounting Equation and explain key GAAP principles.",
        "Assets = Liabilities + Owner's Equity. Key GAAP concepts: Business Entity, Money Measurement, Going Concern, Dual Aspect, Accrual, Matching, and Conservatism."
      ],
      [
        "What is IFRS and why is it needed?",
        "International Financial Reporting Standards provide a uniform global accounting language enabling cross-border comparability and transparency of financial statements."
      ]
    ],
    "important": [
      [
        "Distinguish between Financial, Cost, and Management Accounting.",
        "Financial records historical results for external users; Cost tracks unit production cost; Management supports internal planning and decision-making."
      ]
    ]
  },
  "acc:1": {
    "pyq": [
      [
        "State the Golden Rules of Double-Entry Accounting.",
        "Personal A/c: Debit the receiver, Credit the giver. Real A/c: Debit what comes in, Credit what goes out. Nominal A/c: Debit all expenses/losses, Credit all incomes/gains."
      ],
      [
        "Differentiate between Capital Expenditure and Revenue Expenditure.",
        "Capital expenditure acquires/improves long-term assets (shown on Balance Sheet); Revenue expenditure covers day-to-day recurring expenses (debited to Trading/P&L)."
      ]
    ],
    "important": [
      [
        "What is a Trial Balance and what errors does it fail to detect?",
        "A statement verifying total debits equal total credits after posting. It misses errors of omission, commission with equal amounts, principle errors, and compensating errors."
      ]
    ]
  },
  "acc:2": {
    "pyq": [
      [
        "Explain treatment of Outstanding Expenses, Prepaid Expenses, and Provision for Doubtful Debts in Final Accounts.",
        "Outstanding expense is added in P&L and shown as Liability; Prepaid is deducted in P&L and shown as Asset; Provision for Doubtful Debts is debited to P&L and deducted from Sundry Debtors on Balance Sheet."
      ]
    ],
    "important": [
      [
        "Distinguish between Trading Account, Profit & Loss Account, and Balance Sheet.",
        "Trading A/c computes Gross Profit; P&L A/c computes Net Profit; Balance Sheet reports Assets, Liabilities, and Capital on a specific date."
      ]
    ]
  },
  "acc:3": {
    "pyq": [
      [
        "Explain Current Ratio, Quick Ratio, and Debt-Equity Ratio.",
        "Current Ratio = Current Assets / Current Liabilities (ideal ~2:1). Quick Ratio = (Current Assets - Inventory - Prepaid) / Current Liabilities (ideal ~1:1). Debt-Equity = Long-term Debt / Shareholders' Equity."
      ],
      [
        "Outline the three sections of a Cash Flow Statement (Indirect Method).",
        "Operating Activities (starting from Net Profit adjusted for non-cash items & working capital), Investing Activities (fixed assets), and Financing Activities (shares, loans, dividends)."
      ]
    ],
    "important": [
      [
        "List objectives of Financial Statement Analysis.",
        "Evaluating liquidity, solvency, profitability, operational efficiency, and future earning capacity."
      ]
    ]
  },
  "acc:4": {
    "pyq": [
      [
        "Explain the three core Financial Management decisions and the Liquidity vs Profitability trade-off.",
        "Investment (capital budgeting), Financing (debt-equity mix), and Dividend decisions. Holding excessive liquid cash reduces risk but lowers returns; prioritizing profitability increases illiquidity risk."
      ],
      [
        "Explain Time Value of Money: Compounding vs Discounting.",
        "A rupee today is worth more than tomorrow due to earning potential. Compounding finds Future Value FV = PV(1+r)^n; Discounting finds Present Value PV = FV/(1+r)^n."
      ]
    ],
    "important": [
      [
        "Compare short-term and long-term sources of finance.",
        "Short-term: trade credit, bank overdraft, commercial paper (<1 yr). Long-term: equity shares, preference shares, debentures, term loans."
      ]
    ]
  },
  "java:0": {
    "pyq": [
      [
        "Explain JVM architecture and why Java is platform-independent.",
        "javac compiles .java source into platform-neutral .class bytecode. Each OS runs its own JVM (ClassLoader, Runtime Data Areas, Execution Engine/JIT) to execute that bytecode ('Write Once, Run Anywhere')."
      ],
      [
        "Differentiate between >> and >>> bitwise operators in Java.",
        ">> is signed arithmetic right shift preserving the sign bit; >>> is unsigned logical right shift filling leftmost bits with 0."
      ]
    ],
    "important": [
      [
        "List Java primitive data types and their byte sizes.",
        "byte (1), short (2), int (4), long (8), float (4), double (8), char (2, UTF-16), boolean (JVM-dependent, 1-bit logical)."
      ]
    ]
  },
  "java:1": {
    "pyq": [
      [
        "Explain 'this' and 'super' keywords in Java with examples.",
        "'this' refers to the current object instance (disambiguating fields or chaining constructors via this()). 'super' accesses parent class fields, overridden methods, or parent constructors via super()."
      ],
      [
        "Why doesn't Java support multiple inheritance of classes, and how is it solved?",
        "To avoid the Diamond Problem ambiguity. Java allows a class to implement multiple interfaces instead."
      ]
    ],
    "important": [
      [
        "What is the role of static variables, methods, and static blocks?",
        "Static members belong to the class rather than instances, are shared across all objects, and static blocks execute once when the class loads."
      ]
    ]
  },
  "java:2": {
    "pyq": [
      [
        "Compare Method Overloading (compile-time) vs Method Overriding (runtime polymorphism).",
        "Overloading defines multiple methods in the same class with different parameter lists. Overriding redefines a superclass method in a subclass with the same signature using dynamic method dispatch."
      ],
      [
        "Explain the three uses of the 'final' keyword in Java.",
        "final variable = constant; final method = cannot be overridden; final class = cannot be inherited (e.g., String)."
      ]
    ],
    "important": [
      [
        "Differentiate between String, Vector/ArrayList, and Wrapper classes.",
        "String is immutable; Vector is synchronized growable array; Wrapper classes (Integer, Double, etc.) box primitives into objects for collections and autoboxing."
      ]
    ]
  },
  "java:3": {
    "pyq": [
      [
        "Compare Abstract Class and Interface in Java.",
        "Abstract classes can hold constructors, instance state, and concrete + abstract methods (single inheritance). Interfaces define contracts (public static final constants + abstract/default/static methods) supporting multiple implementation."
      ],
      [
        "Explain Java's four access modifiers (private, default, protected, public).",
        "private: same class; default (package-private): same package; protected: same package + subclasses in other packages; public: everywhere."
      ]
    ],
    "important": [
      [
        "What are user-defined packages and how are they imported?",
        "Namespaces declared via 'package com.app;' at the top of files to organize classes and prevent naming collisions."
      ]
    ]
  },
  "java:4": {
    "pyq": [
      [
        "Differentiate between Checked and Unchecked Exceptions in Java.",
        "Checked exceptions (e.g., IOException, SQLException) are verified at compile time and must be caught or declared with 'throws'. Unchecked exceptions (RuntimeException subclasses like NullPointerException) occur at runtime."
      ],
      [
        "Explain the Java Thread Life Cycle and synchronization.",
        "States: New -> Runnable -> Running -> Blocked/Waiting/Timed Waiting -> Terminated. 'synchronized' acquires an object monitor lock so only one thread executes a critical section at once."
      ]
    ],
    "important": [
      [
        "Compare creating threads by extending Thread vs implementing Runnable.",
        "Implementing Runnable is preferred because Java only permits single class inheritance, leaving the class free to extend another base class."
      ]
    ]
  },
  "nbca401:2": {
    "pyq": [
      [
        "Explain the Java Servlet Lifecycle (init, service, destroy) and GET vs POST.",
        "Servlet container loads servlet, calls init() once, routes concurrent requests to service() -> doGet()/doPost(), and calls destroy() before unloading. GET appends parameters in URL; POST sends data in the HTTP request body."
      ],
      [
        "List the steps to connect to MySQL using JDBC.",
        "Load driver -> Open Connection via DriverManager.getConnection() -> Create PreparedStatement -> Execute query/update -> Process ResultSet -> Close resources."
      ]
    ],
    "important": [
      [
        "Compare JSP and Servlets.",
        "Servlets are Java classes embedding HTML output; JSP writes HTML-centric pages with embedded scriptlets/JSTL compiled automatically into servlets by the container."
      ]
    ]
  },
  "nbca402:2": {
    "pyq": [
      [
        "Compare Dijkstra's and Bellman-Ford shortest path algorithms.",
        "Dijkstra's greedy algorithm runs faster (O((V+E) log V)) but requires non-negative edge weights; Bellman-Ford handles negative weights and detects negative weight cycles in O(V*E)."
      ]
    ],
    "important": [
      [
        "Distinguish between Greedy method and Dynamic Programming.",
        "Greedy makes locally optimal choices without revisiting decisions (e.g., fractional knapsack); Dynamic Programming solves overlapping subproblems bottom-up/memoized for global optimum (e.g., 0/1 knapsack)."
      ]
    ]
  },
  "nbca402:4": {
    "pyq": [
      [
        "Differentiate between P, NP, NP-Complete, and NP-Hard problems.",
        "P: solvable in polynomial time; NP: verifiable in polynomial time; NP-Complete: in NP and every NP problem reduces to it; NP-Hard: at least as hard as NP-Complete (not necessarily in NP)."
      ]
    ],
    "important": [
      [
        "Compare Backtracking and Branch-and-Bound.",
        "Backtracking explores depth-first pruning infeasible branches (N-Queen, Graph Coloring); Branch-and-Bound uses cost bounds (often BFS/best-first) for optimization problems."
      ]
    ]
  },
  "nbca404:0": {
    "pyq": [
      [
        "Compare DDA and Bresenham's Line Drawing algorithms.",
        "DDA uses floating-point arithmetic and rounding each step; Bresenham's uses integer decision parameters and additions only, making it much faster in hardware."
      ]
    ],
    "important": [
      [
        "Explain Cohen-Sutherland 4-bit region outcodes (TBRL).",
        "Assigns Top, Bottom, Right, Left bits to endpoints: trivial accept if both 0000, trivial reject if bitwise AND != 0000, otherwise clip against window boundary."
      ]
    ]
  },
  "nbca501:0": {
    "pyq": [
      [
        "List all 7 layers of the OSI model and compare Circuit vs Packet Switching.",
        "OSI: Physical, Data Link, Network, Transport, Session, Presentation, Application. Circuit switching reserves a dedicated end-to-end path; Packet switching splits data into routed packets sharing links."
      ]
    ],
    "important": [
      [
        "Compare IPv4 and IPv6 addressing.",
        "IPv4 uses 32-bit dotted-decimal addresses (~4.3B); IPv6 uses 128-bit hexadecimal addresses with simplified headers and built-in IPsec support."
      ]
    ]
  },
  "nbca502:2": {
    "pyq": [
      [
        "Differentiate between Type I and Type II errors and explain p-value in hypothesis testing.",
        "Type I error (alpha) rejects a true null hypothesis (false positive); Type II error (beta) fails to reject a false null hypothesis. If p-value <= alpha, reject H0."
      ]
    ],
    "important": [
      [
        "Compare Z-test, t-test, Chi-Square, and ANOVA.",
        "Z/t-tests compare means (t for small n / unknown sigma); Chi-Square tests independence/goodness-of-fit on categorical frequencies; ANOVA compares means across 3+ groups."
      ]
    ]
  },
  "nbca503:1": {
    "pyq": [
      [
        "Compare Uninformed (BFS/DFS) and Heuristic (Best-First, Hill Climbing) search.",
        "Uninformed search explores blindly without domain cost estimates; heuristic search uses h(n) to prioritize promising states toward the goal."
      ]
    ],
    "important": [
      [
        "Distinguish between Forward Chaining and Backward Chaining in rule-based systems.",
        "Forward chaining is data-driven from known facts to conclusions; backward chaining is goal-driven working backwards from a hypothesis to supporting facts."
      ]
    ]
  },
  "nbca504:0": {
    "pyq": [
      [
        "Explain the objectives of India's Information Technology Act, 2000 and CIA Triad.",
        "IT Act 2000 provides legal recognition for electronic records, digital signatures, e-governance, and defines cyber-crime penalties. CIA Triad stands for Confidentiality, Integrity, and Availability."
      ]
    ],
    "important": [
      [
        "Distinguish between Symmetric and Asymmetric encryption and Digital Signatures.",
        "Digital signatures hash the document and encrypt the digest with the sender's private key, proving authenticity, integrity, and non-repudiation."
      ]
    ]
  },
  "nbca601:1": {
    "pyq": [
      [
        "Compare Linear Regression, Logistic Regression, and Support Vector Machines (SVM).",
        "Linear regression predicts continuous outputs; Logistic regression outputs class probabilities via sigmoid; SVM finds the maximum-margin hyperplane separating classes."
      ]
    ],
    "important": [
      [
        "Explain Bagging (Random Forest) vs Boosting in Ensemble Learning.",
        "Bagging trains independent trees in parallel on bootstrap samples to cut variance; Boosting trains weak learners sequentially focusing on prior errors to cut bias."
      ]
    ]
  },
  "nbca601:3": {
    "pyq": [
      [
        "Compare K-Means and DBSCAN clustering, and explain PCA.",
        "K-Means partitions data into k spherical clusters around centroids; DBSCAN discovers arbitrary-shaped density clusters and marks outliers as noise. PCA projects high-dimensional features onto orthogonal principal components."
      ]
    ],
    "important": [
      [
        "What is the Curse of Dimensionality?",
        "As feature count grows, data becomes sparse and distance metrics lose contrast, requiring more samples or dimensionality reduction (PCA)."
      ]
    ]
  },
  "nbca602:2": {
    "pyq": [
      [
        "Compare Lossless (Huffman, LZW) vs Lossy (JPEG, MPEG) multimedia compression.",
        "Lossless compression reconstructs exact original bytes (used for text/executables); Lossy compression discards perceptually minor spatial/temporal detail for much higher compression ratios in images, audio, and video."
      ]
    ],
    "important": [
      [
        "Outline JPEG compression stages.",
        "Color transform (YCbCr) -> 8x8 DCT -> Quantization -> Zig-Zag scan -> Run-Length & Huffman entropy encoding."
      ]
    ]
  },
  "nbca603:1": {
    "pyq": [
      [
        "Compare PERT and CPM network diagrams and explain Earned Value Analysis (EVA).",
        "CPM uses deterministic activity durations on critical paths; PERT uses optimistic, most-likely, and pessimistic estimates. EVA tracks SPI = EV/PV and CPI = EV/AC."
      ]
    ],
    "important": [
      [
        "What is a Work Breakdown Structure (WBS)?",
        "A hierarchical decomposition of total project scope into manageable deliverables and work packages."
      ]
    ]
  }
};
