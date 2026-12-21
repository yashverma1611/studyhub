export const CURATED_MCQS = {
  "nbca101:0": [
    [
      "Which electronic switching component characterized second-generation computers?",
      [
        "Transistors",
        "Vacuum tubes",
        "VLSI microprocessors",
        "Optical quantum gates"
      ],
      "Second-generation computers replaced vacuum tubes with smaller, faster transistors."
    ],
    [
      "Which CPU unit performs arithmetic calculations and logical comparisons?",
      [
        "Arithmetic Logic Unit (ALU)",
        "Memory Address Register",
        "Cache Controller",
        "DMA Engine"
      ],
      "The ALU executes arithmetic (+, -, *, /) and logical comparisons."
    ]
  ],
  "nbca101:1": [
    [
      "Which memory stores motherboard configuration settings using a small coin-cell battery?",
      [
        "CMOS",
        "SRAM Cache",
        "Optical Disk",
        "Virtual Swap"
      ],
      "CMOS retains BIOS hardware settings across power-off."
    ],
    [
      "Which volatile RAM type uses flip-flops and serves as high-speed CPU cache?",
      [
        "SRAM",
        "DRAM",
        "ROM",
        "EEPROM"
      ],
      "Static RAM (SRAM) is faster than DRAM and does not require periodic capacitor refresh."
    ]
  ],
  "nbca102:0": [
    [
      "Which operator in C has right-to-left associativity?",
      [
        "Assignment (=)",
        "Addition (+)",
        "Logical AND (&&)",
        "Bitwise AND (&)"
      ],
      "Assignment operators evaluate right-to-left (e.g., a = b = 5)."
    ],
    [
      "Which operator in C is ternary (takes three operands)?",
      [
        "Conditional operator (?:)",
        "Bitwise XOR (^)",
        "Modulo (%)",
        "Dereference (*)"
      ],
      "condition ? expr_true : expr_false evaluates one of two expressions."
    ]
  ],
  "nbca102:1": [
    [
      "Which C storage class preserves a local variable's value across function calls?",
      [
        "static",
        "auto",
        "register",
        "volatile"
      ],
      "A static local variable is initialized once and retains its value between invocations."
    ],
    [
      "Which operator is needed by scanf() to store input into a scalar variable?",
      [
        "Address-of operator (&)",
        "Dereference operator (*)",
        "Scope resolution (::)",
        "Bitwise OR (|)"
      ],
      "scanf() needs the memory address (&var) to write the scanned value."
    ]
  ],
  "nbca102:3": [
    [
      "Why is a 3-tuple representation used for sparse matrices?",
      [
        "To store only non-zero entries and save memory",
        "To enforce binary search sorting",
        "To convert recursion into iteration",
        "To eliminate pointers"
      ],
      "Sparse matrices contain mostly zeros, so storing (row, col, value) saves space."
    ]
  ],
  "nbca102:4": [
    [
      "How does calloc(n, size) differ from malloc(n * size)?",
      [
        "calloc initializes allocated memory bytes to zero",
        "calloc allocates memory on the stack",
        "calloc does not require free()",
        "calloc returns an integer instead of void*"
      ],
      "calloc zero-initializes all allocated bytes, whereas malloc leaves garbage contents."
    ],
    [
      "What is the size of a union in C?",
      [
        "Equal to the size of its largest member (plus alignment padding)",
        "Sum of all member sizes",
        "Always 8 bytes",
        "Half of an equivalent struct"
      ],
      "Union members overlap in the same memory block, sized for the largest member."
    ]
  ],
  "nbca103:3": [
    [
      "Which email protocol is primarily used to send outgoing mail from client to server?",
      [
        "SMTP",
        "POP3",
        "IMAP4",
        "FTP"
      ],
      "Simple Mail Transfer Protocol (SMTP) handles outgoing mail delivery."
    ]
  ],
  "nbca201:0": [
    [
      "In a Row-Major 2D array A[M][N], which elements are stored contiguously in memory?",
      [
        "Elements of the same row",
        "Elements of the same column",
        "Only diagonal elements",
        "Alternate elements"
      ],
      "Row-major storage lays out rows one after another contiguously."
    ],
    [
      "Which linked list lets you traverse both forward and backward from any node?",
      [
        "Doubly Linked List",
        "Singly Linked List",
        "Array Stack",
        "Linear Queue"
      ],
      "Each node in a doubly linked list stores both prev and next pointers."
    ]
  ],
  "nbca201:1": [
    [
      "Which data structure converts Infix expressions to Postfix and evaluates them?",
      [
        "Stack",
        "Queue",
        "Binary Heap",
        "Adjacency Matrix"
      ],
      "Stacks follow LIFO, ideal for operator precedence and parentheses."
    ],
    [
      "What problem does a Circular Queue solve compared to a Linear Array Queue?",
      [
        "Wasted freed slots at the front causing false overflow",
        "Slow O(n) peek operation",
        "Inability to store integers",
        "Stack overflow during recursion"
      ],
      "Wrapping indices modulo capacity reuses dequeued slots."
    ]
  ],
  "nbca201:2": [
    [
      "Which traversal of a Binary Search Tree (BST) prints keys in sorted ascending order?",
      [
        "In-order (Left-Root-Right)",
        "Pre-order (Root-Left-Right)",
        "Post-order (Left-Right-Root)",
        "Level-order"
      ],
      "In-order visits smaller left subtrees, then root, then larger right subtrees."
    ]
  ],
  "nbca202:0": [
    [
      "Which level of DBMS architecture describes the logical structure of the entire database for all users?",
      [
        "Conceptual Schema",
        "External Schema",
        "Internal Schema",
        "Physical Sector Map"
      ],
      "Conceptual schema hides physical storage details and models entities/constraints."
    ]
  ],
  "nbca202:3": [
    [
      "A relation is in 3NF if it is in 2NF and has no:",
      [
        "Transitive dependency of a non-prime attribute on a candidate key",
        "Atomic attributes",
        "Primary keys",
        "Foreign keys"
      ],
      "3NF removes transitive dependencies between non-key attributes."
    ],
    [
      "When is a relation in Boyce-Codd Normal Form (BCNF)?",
      [
        "For every non-trivial functional dependency X -> Y, X is a superkey",
        "All attributes are nullable",
        "It has no indexes",
        "It uses only one column"
      ],
      "BCNF requires every determinant to be a superkey."
    ]
  ],
  "nbca203:1": [
    [
      "Which CPU scheduling algorithm minimizes average waiting time for non-preemptive jobs?",
      [
        "Shortest Job First (SJF)",
        "First-Come, First-Served (FCFS)",
        "Round Robin",
        "Random Dispatch"
      ],
      "SJF minimizes average waiting time but risks starvation of long jobs."
    ],
    [
      "What is the convoy effect most closely associated with?",
      [
        "FCFS scheduling",
        "Round Robin scheduling",
        "Priority inheritance",
        "Multilevel feedback queues"
      ],
      "In FCFS, short CPU bursts wait behind one long CPU-bound process."
    ]
  ],
  "nbca203:2": [
    [
      "Which of the following is NOT one of the four Coffman conditions for deadlock?",
      [
        "Preemptive scheduling",
        "Mutual exclusion",
        "Hold and wait",
        "Circular wait"
      ],
      "The four Coffman conditions are Mutual Exclusion, Hold & Wait, No Preemption, and Circular Wait."
    ],
    [
      "Banker's Algorithm is classified under which deadlock strategy?",
      [
        "Deadlock Avoidance",
        "Deadlock Detection",
        "Deadlock Ignorance",
        "Spooling"
      ],
      "Banker's Algorithm dynamically checks for a safe sequence before granting resources."
    ]
  ],
  "nbca203:3": [
    [
      "Which page replacement algorithm can suffer from Belady's Anomaly?",
      [
        "FIFO",
        "LRU",
        "Optimal",
        "LFU Stack"
      ],
      "In FIFO, allocating more frames can occasionally increase page faults."
    ]
  ],
  "nbca205:0": [
    [
      "Why are NAND and NOR called universal logic gates?",
      [
        "Any Boolean function can be realized using only NAND or only NOR gates",
        "They consume zero voltage",
        "They operate only on decimal digits",
        "They replace RAM"
      ],
      "Both NAND and NOR are functionally complete."
    ]
  ],
  "python:0": [
    [
      "What is the output of 2 + 3 * 2 ** 2 // 4 in Python?",
      [
        "5",
        "25",
        "7",
        "4"
      ],
      "Exponentiation (2**2=4) binds tightest, then 3*4=12, 12//4=3, and 2+3=5."
    ],
    [
      "In Python's execution cycle, source code is first compiled into what before the PVM runs it?",
      [
        "Bytecode (.pyc)",
        "Native x86 assembly directly",
        "Java .class files",
        "LLVM bitcode only"
      ],
      "CPython compiles .py source into platform-independent bytecode executed by the PVM."
    ],
    [
      "What does short-circuiting mean for `False and expensive_fn()`?",
      [
        "expensive_fn() is never called",
        "expensive_fn() runs twice",
        "Python raises a SyntaxError",
        "Both operands evaluate first"
      ],
      "Because False 'and' anything is False, Python skips evaluating the right-hand operand."
    ],
    [
      "Which built-in function explicitly converts string '42' to an integer?",
      [
        "int('42')",
        "str(42)",
        "ord('42')",
        "cast(int, '42')"
      ],
      "int('42') parses the string literal into integer 42."
    ],
    [
      "Which statement about Python variables is true?",
      [
        "Variables are references bound dynamically to typed objects at runtime",
        "Variables require explicit type keywords like int x",
        "Variables cannot be reassigned to another type",
        "Constants cannot be modified by convention or runtime"
      ],
      "Python is dynamically typed: types live on objects, not variable declarations."
    ]
  ],
  "python:1": [
    [
      "Which Python collection is ordered, immutable, and hashable when containing immutable items?",
      [
        "Tuple",
        "List",
        "Dictionary",
        "Set"
      ],
      "Tuples cannot be mutated in place and can serve as dictionary keys if elements are hashable."
    ],
    [
      "What does `nums.extend([4, 5])` do when `nums = [1, 2, 3]`?",
      [
        "Produces [1, 2, 3, 4, 5]",
        "Produces [1, 2, 3, [4, 5]]",
        "Replaces nums with [4, 5]",
        "Raises TypeError"
      ],
      "extend() appends each item from the iterable individually, unlike append()."
    ],
    [
      "What happens if you access a missing key using `d.get('score', 0)`?",
      [
        "Returns 0 without raising KeyError",
        "Raises KeyError",
        "Inserts 'score': 0 into d permanently",
        "Returns False"
      ],
      "dict.get(key, default) returns the fallback default safely."
    ],
    [
      "Which statement skips the rest of the current loop body and jumps to the next iteration?",
      [
        "continue",
        "break",
        "pass",
        "return"
      ],
      "continue advances to the next loop iteration; break exits the loop."
    ],
    [
      "Since Python 3.7, what order do dictionaries preserve by language specification?",
      [
        "Insertion order",
        "Alphabetical key order",
        "Descending value order",
        "Random hash order"
      ],
      "Python guarantees dictionary iteration follows key insertion order."
    ]
  ],
  "python:2": [
    [
      "Given `s = 'PYTHON'`, what does `s[::-1]` evaluate to?",
      [
        "'NOHTYP'",
        "'PYTHO'",
        "'PTO'",
        "IndexError"
      ],
      "A slice step of -1 traverses the sequence in reverse."
    ],
    [
      "Inside a function `def f(*args, **kwargs):`, what types are `args` and `kwargs`?",
      [
        "args is a tuple, kwargs is a dict",
        "args is a list, kwargs is a set",
        "Both are dictionaries",
        "Both are lists"
      ],
      "*args packs extra positional arguments as a tuple; **kwargs packs extra keyword arguments as a dict."
    ],
    [
      "Which keyword lets a function assign to a module-level variable instead of creating a local one?",
      [
        "global",
        "static",
        "extern",
        "public"
      ],
      "Declaring `global var` binds assignments inside the function to module scope."
    ],
    [
      "What characterizes a Python `lambda` function?",
      [
        "An anonymous single-expression function",
        "A multi-statement coroutine",
        "A compiled C extension",
        "A class constructor"
      ],
      "lambda evaluates and returns a single expression without needing def."
    ],
    [
      "What is the result of `'study'[1:4]`?",
      [
        "'tud'",
        "'stu'",
        "'tudy'",
        "'udy'"
      ],
      "Indices 1, 2, and 3 are 't', 'u', 'd' (stop index 4 is exclusive)."
    ]
  ],
  "python:3": [
    [
      "How does Python implement private-like attribute name mangling inside a class?",
      [
        "Prefixing the attribute name with double underscore (__attr)",
        "Using the private keyword",
        "Prefixing with @private",
        "Declaring inside __init__ only"
      ],
      "Python mangles `__attr` to `_ClassName__attr` to avoid accidental subclass collisions."
    ],
    [
      "How do you invoke a parent class's overridden method inside a subclass in Python?",
      [
        "super().method_name()",
        "parent.method_name()",
        "base::method_name()",
        "this.super()"
      ],
      "super() returns a proxy object delegating method calls to the parent MRO."
    ],
    [
      "To create a custom exception in Python, a class should inherit from which base class?",
      [
        "Exception",
        "ObjectError",
        "BaseLoop",
        "ThrowableInterface"
      ],
      "User-defined exceptions inherit from Exception (or a subclass of it)."
    ],
    [
      "What happens when a subclass defines a method with the same name and signature as its parent?",
      [
        "Method Overriding",
        "Method Overloading",
        "Name Mangling",
        "Operator Boxing"
      ],
      "Redefining an inherited method in a child class is Method Overriding."
    ],
    [
      "Which block in try/except/else/finally always executes whether an exception occurred or not?",
      [
        "finally",
        "else",
        "except",
        "raise"
      ],
      "finally is guaranteed to run for cleanup tasks."
    ]
  ],
  "python:4": [
    [
      "What is the worst-case time complexity of Binary Search on a sorted list of n items?",
      [
        "O(log n)",
        "O(n)",
        "O(n log n)",
        "O(1)"
      ],
      "Each comparison halves the remaining search interval."
    ],
    [
      "Which sorting algorithm guarantees O(n log n) time in worst, average, and best cases using divide-and-conquer?",
      [
        "Merge Sort",
        "Insertion Sort",
        "Selection Sort",
        "Bubble Sort"
      ],
      "Merge Sort always splits and merges in O(n log n) time."
    ],
    [
      "Why should files be opened using `with open(path, 'r') as f:`?",
      [
        "It automatically closes the file even if an exception occurs",
        "It converts binary files to JSON",
        "It locks the file for all users",
        "It skips buffering"
      ],
      "Context managers ensure deterministic cleanup via __exit__."
    ],
    [
      "Which sort performs best (O(n)) when the input list is already nearly sorted?",
      [
        "Insertion Sort",
        "Selection Sort",
        "Merge Sort always O(n)",
        "Heap Sort"
      ],
      "Insertion Sort makes only linear comparisons when elements are already mostly ordered."
    ],
    [
      "What precondition is required for Binary Search to work correctly?",
      [
        "The collection must be sorted",
        "Elements must all be positive integers",
        "List length must be a power of 2",
        "The collection must be a dictionary"
      ],
      "Binary Search relies on ordering to discard half the search space."
    ]
  ],
  "ca:0": [
    [
      "Which statement best distinguishes Computer Architecture from Computer Organization?",
      [
        "Architecture covers programmer-visible instruction sets; Organization covers hardware circuits and control signals",
        "Architecture refers only to RAM size; Organization refers to keyboard layout",
        "They are completely unrelated terms for software UI",
        "Organization comes before instruction design in every CPU"
      ],
      "Architecture is the conceptual/programmer view; Organization is the physical realization."
    ],
    [
      "Which memory sits closest to the CPU execution units with the lowest latency?",
      [
        "CPU Registers",
        "L3 Cache",
        "Main DRAM",
        "NVMe SSD"
      ],
      "Registers sit directly inside the CPU core for single-cycle access."
    ],
    [
      "What is the primary job of the Control Unit (CU)?",
      [
        "Fetching, decoding instructions, and generating timing/control signals",
        "Performing floating-point multiplication",
        "Storing permanent OS files",
        "Managing Ethernet packets"
      ],
      "The CU orchestrates data movement across ALU, registers, and memory."
    ],
    [
      "Which bus carries memory addresses from the CPU to main memory?",
      [
        "Address Bus",
        "Control Bus",
        "Power Bus",
        "Serial USB"
      ],
      "The unidirectional Address Bus specifies target memory locations."
    ],
    [
      "What does the ALU directly update after arithmetic/comparison operations?",
      [
        "Status flags (Zero, Carry, Sign, Overflow)",
        "Hard disk partition table",
        "BIOS flash",
        "Monitor refresh rate"
      ],
      "Condition codes/flags record outcomes for subsequent branch instructions."
    ]
  ],
  "ca:1": [
    [
      "In Flynn's taxonomy, modern multi-core CPUs running independent threads on separate data belong to:",
      [
        "MIMD",
        "SISD",
        "SIMD",
        "MISD"
      ],
      "Multiple Instruction, Multiple Data (MIMD) captures multi-core processors."
    ],
    [
      "Which is a hallmark feature of RISC architecture?",
      [
        "Fixed-length instructions and load/store memory access",
        "Hundreds of complex variable-length microcoded instructions",
        "Direct memory-to-memory arithmetic in every opcode",
        "Elimination of general-purpose registers"
      ],
      "RISC relies on simple fixed-length instructions and register-to-register execution."
    ],
    [
      "During the instruction cycle, which register holds the address of the NEXT instruction to fetch?",
      [
        "Program Counter (PC)",
        "Instruction Register (IR)",
        "Accumulator (AC)",
        "Stack Pointer (SP) only"
      ],
      "The PC tracks the next instruction address and increments after fetch."
    ],
    [
      "Which classification categorizes parallel computers by word size and bit-slice parallelism?",
      [
        "Feng's Classification",
        "Flynn's Classification",
        "Moore's Law",
        "Amdahl's Metric"
      ],
      "Feng's scheme classifies systems based on serial vs parallel bit/word processing."
    ],
    [
      "What are micro-operations?",
      [
        "Elementary operations executed on data stored in registers during one clock pulse",
        "High-level Python functions",
        "Disk defragmentation passes",
        "Operating system syscalls"
      ],
      "Each instruction sub-cycle comprises primitive register transfer micro-operations."
    ]
  ],
  "ca:2": [
    [
      "According to Amdahl's Law, if 50% of a program is strictly sequential, what is the maximum theoretical speedup even with infinite processors?",
      [
        "2x",
        "10x",
        "50x",
        "Unlimited"
      ],
      "S <= 1 / (1 - P) = 1 / 0.5 = 2x."
    ],
    [
      "In a d-dimensional Hypercube interconnection network, how many total nodes exist?",
      [
        "2^d",
        "d^2",
        "2 * d",
        "d!"
      ],
      "A d-cube connects 2^d nodes, each having degree d."
    ],
    [
      "Which PRAM variant allows multiple processors to read and write the SAME memory cell concurrently?",
      [
        "CRCW (Concurrent Read Concurrent Write)",
        "EREW",
        "CREW",
        "ERCW"
      ],
      "CRCW permits simultaneous reads and writes to the same location."
    ],
    [
      "Which network topology has nodes arranged in a 2D grid connected only to immediate neighbors?",
      [
        "Mesh Network",
        "Hypercube Network",
        "Star Network",
        "Fully Connected"
      ],
      "A 2D Mesh links internal nodes to N/S/E/W neighbors (degree 4)."
    ],
    [
      "What is the diameter of a d-dimensional Hypercube network?",
      [
        "d",
        "2^d",
        "d/2",
        "1"
      ],
      "At most d bit-flips separate any two binary node labels in a d-cube."
    ]
  ],
  "ca:3": [
    [
      "Which pipeline hazard occurs when an instruction depends on the result of a previous in-flight instruction?",
      [
        "Data Hazard (e.g., RAW)",
        "Structural Hazard",
        "Thermal Hazard",
        "Bus Parity Error"
      ],
      "Read-After-Write (RAW) is the classic true data dependency hazard."
    ],
    [
      "Which hardware technique routes an ALU output directly to the next instruction's ALU input without waiting for register writeback?",
      [
        "Internal Forwarding (Bypassing)",
        "Paging",
        "Spooling",
        "Instruction Folding"
      ],
      "Operand forwarding eliminates many RAW pipeline stalls."
    ],
    [
      "What does a Reservation Table in pipeline scheduling specify?",
      [
        "Which pipeline stages are occupied at each clock cycle",
        "User login timestamps",
        "Virtual memory page permissions",
        "Hard disk sector bad blocks"
      ],
      "Reservation tables identify forbidden latencies to schedule collision-free instructions."
    ],
    [
      "Which hazard arises from branch/jump instructions changing the program counter mid-pipeline?",
      [
        "Control Hazard",
        "Structural Hazard",
        "WAW Hazard",
        "Cache Coherency Fault"
      ],
      "Control (branch) hazards occur before the branch target/outcome is known."
    ],
    [
      "What causes a Structural Hazard?",
      [
        "Two instructions simultaneously needing the same hardware resource",
        "Dividing by zero",
        "A syntax error in assembly",
        "Too many registers"
      ],
      "Resource contention (like single shared memory for fetch & load) causes structural stalls."
    ]
  ],
  "ca:4": [
    [
      "In which execution model does an instruction fire as soon as all its required input operands become available?",
      [
        "Data-Flow Mechanism",
        "Control-Flow Mechanism",
        "Batch Spooling",
        "Interrupt Polling"
      ],
      "Data-flow execution is driven by operand availability rather than a Program Counter."
    ],
    [
      "What does Grain Size measure in parallel computing?",
      [
        "Ratio of computation work to communication/synchronization overhead",
        "CPU transistor lithography in nm",
        "RAM refresh interval",
        "Size of a file sector"
      ],
      "Coarse-grain tasks do substantial computation between communication events."
    ],
    [
      "What is Grain Packing?",
      [
        "Combining multiple small tasks into a larger grain to cut scheduling/communication overhead",
        "Compressing RAM pages",
        "Packing bytes into big-endian order",
        "Splitting threads into smaller fibers"
      ],
      "Grain packing balances parallelism against communication cost."
    ],
    [
      "In Demand-Driven (reduction) execution, when is an operation evaluated?",
      [
        "Only when its result is explicitly required by another computation",
        "Before the program starts",
        "Every clock cycle unconditionally",
        "Randomly via round-robin"
      ],
      "Demand-driven architectures follow lazy evaluation."
    ],
    [
      "How does Static Multiprocessor Scheduling differ from dynamic scheduling?",
      [
        "Task-to-processor assignments are determined at compile time before execution",
        "Tasks migrate every millisecond at runtime",
        "No dependency graph is used",
        "Only single-core CPUs support it"
      ],
      "Static scheduling maps the task DAG onto processors prior to runtime."
    ]
  ],
  "se:0": [
    [
      "Which SDLC model explicitly integrates iterative cycles with systematic Risk Analysis at each phase?",
      [
        "Spiral Model",
        "Waterfall Model",
        "Big Bang Model",
        "Code-and-Fix"
      ],
      "Boehm's Spiral Model emphasizes continuous risk assessment every iteration."
    ],
    [
      "Which model works best when requirements are unclear initially and users need hands-on early demos?",
      [
        "Prototype Model",
        "Strict Waterfall",
        "V-Model without demos",
        "Cleanroom Assembly"
      ],
      "Prototyping clarifies ambiguous user requirements early."
    ],
    [
      "What was the 'Software Crisis'?",
      [
        "Growing inability to deliver complex software on time, on budget, and defect-free",
        "A hardware CPU voltage spike in 1970",
        "Lack of internet cables",
        "Deprecation of assembly language"
      ],
      "Rising software complexity outpaced ad-hoc coding practices."
    ],
    [
      "Which Agile value takes priority over 'comprehensive documentation'?",
      [
        "Working software",
        "Strict upfront contracts",
        "Rigid phase sign-offs",
        "Zero customer interaction"
      ],
      "The Agile Manifesto values working software over comprehensive documentation."
    ],
    [
      "Which quality attribute measures how easily software can be modified to fix bugs or add features?",
      [
        "Maintainability",
        "Portability",
        "Throughput",
        "Aesthetic Contrast"
      ],
      "Maintainability covers ease of analysis, change, stability, and testability."
    ]
  ],
  "se:1": [
    [
      "Which statement accurately summarizes Verification vs Validation?",
      [
        "Verification: 'Are we building the product right?'; Validation: 'Are we building the right product?'",
        "Verification runs unit tests only; Validation writes code",
        "They are identical terms",
        "Validation happens before requirements exist"
      ],
      "Verification checks compliance to specs; Validation checks fitness for real user needs."
    ],
    [
      "How many maturity levels exist in the SEI-CMM framework?",
      [
        "5 levels (Initial to Optimizing)",
        "3 levels",
        "7 levels",
        "10 levels"
      ],
      "CMM defines Levels 1 (Initial), 2 (Repeatable), 3 (Defined), 4 (Managed), and 5 (Optimizing)."
    ],
    [
      "What does a Data Flow Diagram (DFD) model?",
      [
        "Flow and transformation of data through processes and data stores",
        "Class inheritance hierarchies",
        "Exact C++ memory pointers",
        "UI CSS grid spacing"
      ],
      "DFDs capture external entities, processes, data stores, and data flows."
    ],
    [
      "Which IEEE standard specifically provides recommended practice for Software Requirements Specifications (SRS)?",
      [
        "IEEE 830",
        "IEEE 802.11",
        "IEEE 754",
        "IEEE 1394"
      ],
      "IEEE 830 (superseded into ISO/IEC/IEEE 29148) defines SRS structure and quality."
    ],
    [
      "What is the goal of a Feasibility Study during requirements engineering?",
      [
        "Assess technical, economic, and operational viability before committing full resources",
        "Deploy production containers",
        "Minify JavaScript bundles",
        "Write final user manuals"
      ],
      "Feasibility evaluates whether the project is worth building and achievable."
    ]
  ],
  "se:2": [
    [
      "What combination of Cohesion and Coupling represents high-quality modular software design?",
      [
        "High Cohesion and Low Coupling",
        "Low Cohesion and High Coupling",
        "Zero Cohesion and Maximum Coupling",
        "Random Cohesion"
      ],
      "Modules should be internally focused (high cohesion) and minimally dependent on others (low coupling)."
    ],
    [
      "In McCabe's Cyclomatic Complexity, for a flow graph with E edges, N nodes, and 1 connected component, what is V(G)?",
      [
        "E - N + 2",
        "E + N - 2",
        "N - E + 1",
        "E * N"
      ],
      "V(G) = E - N + 2P (with P=1 gives E - N + 2)."
    ],
    [
      "Which metric estimates software size independently of programming language using inputs, outputs, inquiries, and files?",
      [
        "Function Point (FP)",
        "Lines of Code (LOC)",
        "Clock Cycles",
        "Halstead Effort"
      ],
      "Function Points measure functional user-facing size regardless of implementation language."
    ],
    [
      "Which type of Cohesion is considered the strongest and most desirable?",
      [
        "Functional Cohesion",
        "Coincidental Cohesion",
        "Temporal Cohesion",
        "Logical Cohesion"
      ],
      "Functional cohesion means every element inside a module contributes to one well-defined task."
    ],
    [
      "Which type of Coupling is the worst (tightest) dependency between two modules?",
      [
        "Content Coupling",
        "Data Coupling",
        "Stamp Coupling",
        "Control Coupling"
      ],
      "Content coupling occurs when one module directly alters internal data/code of another."
    ]
  ],
  "se:3": [
    [
      "In Bottom-Up integration testing, what dummy module simulates a missing higher-level caller?",
      [
        "Test Driver",
        "Test Stub",
        "Mock Database Only",
        "Code Profiler"
      ],
      "Drivers call the lower-level module under test; Stubs simulate lower-level callees in Top-Down testing."
    ],
    [
      "Which testing approach treats the software as an opaque specification without inspecting source code?",
      [
        "Black Box (Functional) Testing",
        "White Box (Structural) Testing",
        "Basis Path Testing",
        "Branch Coverage"
      ],
      "Black Box testing designs test cases from specs (Equivalence Partitioning, BVA)."
    ],
    [
      "Where does Alpha Testing take place compared to Beta Testing?",
      [
        "Alpha is at the developer's site; Beta is at real customer/user sites",
        "Alpha is automated; Beta uses no computers",
        "Alpha happens after final launch; Beta happens before coding",
        "Both are performed only by regulators"
      ],
      "Alpha tests internal readiness; Beta collects real-world customer feedback."
    ],
    [
      "Why is Regression Testing executed after code changes?",
      [
        "To ensure modifications did not introduce bugs into existing working features",
        "To increase file size",
        "To bypass unit tests",
        "To convert Python to Java"
      ],
      "Regression suites guard against unintended side effects."
    ],
    [
      "Which White Box criterion guarantees every True and False outcome of every decision is exercised?",
      [
        "Branch (Decision) Coverage",
        "Statement Coverage only",
        "Ad-hoc Smoke Check",
        "UI Visual Check"
      ],
      "Branch coverage exercises both outcomes of every conditional branch."
    ]
  ],
  "se:4": [
    [
      "Updating an application to support a new OS or database version falls under which maintenance category?",
      [
        "Adaptive Maintenance",
        "Corrective Maintenance",
        "Preventive Maintenance",
        "Emergency Rollback"
      ],
      "Adaptive maintenance adjusts software to a changing external environment."
    ],
    [
      "Which maintenance category fixes bugs and defects discovered after release?",
      [
        "Corrective Maintenance",
        "Perfective Maintenance",
        "Adaptive Maintenance",
        "Preventive Maintenance"
      ],
      "Corrective maintenance repairs reported faults."
    ],
    [
      "Which equation represents Basic COCOMO effort estimation?",
      [
        "E = a * (KLOC)^b",
        "E = KLOC / a",
        "E = a + b * log(KLOC)",
        "E = (a * b) / KLOC"
      ],
      "Basic COCOMO computes effort in person-months using project-mode constants a and b."
    ],
    [
      "What does Software Configuration Management (SCM) primarily manage?",
      [
        "Version control, change control, baselines, and build tracking",
        "Hardware cooling fans",
        "Employee payroll",
        "SQL query caching"
      ],
      "SCM systematically tracks and controls evolution of software artifacts."
    ],
    [
      "What is Reverse Engineering in software maintenance?",
      [
        "Analyzing existing code to extract higher-level design and specifications",
        "Deleting git history",
        "Deploying uncompiled source",
        "Writing new unit tests from scratch only"
      ],
      "Reverse engineering recovers architecture/design representations from existing systems."
    ]
  ],
  "acc:0": [
    [
      "Which fundamental formula expresses the Accounting Equation?",
      [
        "Assets = Liabilities + Owner's Equity",
        "Assets + Liabilities = Revenue",
        "Profit = Assets - Cash",
        "Capital = Drawings + Expenses"
      ],
      "Every transaction preserves Assets = Liabilities + Capital/Equity."
    ],
    [
      "Under which GAAP concept is a business treated as separate from its owner?",
      [
        "Business Entity Concept",
        "Going Concern Concept",
        "Conservatism Concept",
        "Matching Concept"
      ],
      "Personal owner transactions are kept separate from business records."
    ],
    [
      "Which GAAP principle dictates 'anticipate no profits, but provide for all possible losses'?",
      [
        "Conservatism (Prudence) Principle",
        "Revenue Recognition",
        "Money Measurement",
        "Consistency"
      ],
      "Conservatism prevents overstating assets or income."
    ],
    [
      "What is the primary purpose of IFRS?",
      [
        "Standardize financial reporting globally for cross-border comparability",
        "Eliminate income taxes",
        "Replace bank ledgers with cryptocurrency",
        "Automate payroll math"
      ],
      "IFRS provides a common global reporting standard."
    ],
    [
      "Which concept assumes a business will continue operating into the foreseeable future?",
      [
        "Going Concern Concept",
        "Dual Aspect",
        "Periodicity",
        "Materiality"
      ],
      "Going concern justifies recording assets at historical cost rather than liquidation value."
    ]
  ],
  "acc:1": [
    [
      "Under the Double Entry rules for a Nominal Account, what should be debited and credited?",
      [
        "Debit all expenses & losses; Credit all incomes & gains",
        "Debit what comes in; Credit what goes out",
        "Debit the giver; Credit the receiver",
        "Debit liabilities; Credit assets"
      ],
      "Nominal accounts track expenses/losses (Dr) and incomes/gains (Cr)."
    ],
    [
      "Spending money to purchase new office machinery that lasts 8 years is classified as:",
      [
        "Capital Expenditure",
        "Revenue Expenditure",
        "Deferred Income",
        "Nominal Loss"
      ],
      "Acquiring long-term fixed assets is Capital Expenditure."
    ],
    [
      "Which error will NOT cause a Trial Balance to disagree?",
      [
        "Error of Complete Omission",
        "Posting wrong amount to only one side of an account",
        "Wrong totaling of the debit column",
        "Posting a debit entry on the debit side twice"
      ],
      "Complete omission leaves both debit and credit totals equally unaffected."
    ],
    [
      "What is the process of transferring entries from the Journal into Ledger accounts called?",
      [
        "Posting",
        "Balancing",
        "Auditing",
        "Discounting"
      ],
      "Journalizing records chronologically; Posting classifies into Ledger accounts."
    ],
    [
      "For a Real Account (e.g., Cash or Machinery), the Golden Rule is:",
      [
        "Debit what comes in, Credit what goes out",
        "Debit the receiver, Credit the giver",
        "Debit expenses, Credit revenue",
        "Debit capital, Credit drawings"
      ],
      "Real accounts represent tangible/intangible assets."
    ]
  ],
  "acc:2": [
    [
      "Which financial statement calculates Gross Profit or Gross Loss?",
      [
        "Trading Account",
        "Profit & Loss Account",
        "Balance Sheet",
        "Cash Flow Statement"
      ],
      "Trading Account matches net sales and closing stock against direct purchases/expenses."
    ],
    [
      "How are Outstanding Expenses shown in Final Accounts?",
      [
        "Added to the respective expense in P&L and shown as a Current Liability in Balance Sheet",
        "Deducted from expense and shown as an Asset",
        "Ignored until paid next year",
        "Added to Sales"
      ],
      "Accrual basis requires recording incurred unpaid expenses as both expense and liability."
    ],
    [
      "Prepaid Insurance at year-end appears on the Balance Sheet under:",
      [
        "Current Assets",
        "Current Liabilities",
        "Long-term Debt",
        "Owner Drawings"
      ],
      "Prepaid expenses represent future economic benefit, making them Current Assets."
    ],
    [
      "Provision for Doubtful Debts is subtracted from which Balance Sheet item?",
      [
        "Sundry Debtors (Accounts Receivable)",
        "Sundry Creditors",
        "Share Capital",
        "Closing Stock"
      ],
      "The provision reduces Debtors to their expected realizable value."
    ],
    [
      "Which statement shows the financial position (Assets and Liabilities) on a specific date?",
      [
        "Balance Sheet",
        "Trading Account",
        "Cash Book",
        "Journal Proper"
      ],
      "Balance Sheet is a point-in-time snapshot, unlike period-based Trading/P&L accounts."
    ]
  ],
  "acc:3": [
    [
      "What is the formula for the Quick (Acid-Test) Ratio?",
      [
        "(Current Assets - Inventory - Prepaid Expenses) / Current Liabilities",
        "Current Assets / Total Assets",
        "Net Profit / Equity",
        "Total Debt / Cash"
      ],
      "Quick Ratio excludes slower-moving inventory and prepaids to measure immediate liquidity."
    ],
    [
      "Which ratio measures long-term financial leverage and solvency?",
      [
        "Debt-Equity Ratio",
        "Inventory Turnover Ratio",
        "Gross Profit Ratio",
        "Current Ratio"
      ],
      "Debt-Equity compares borrowed funds against shareholders' equity."
    ],
    [
      "Under the Indirect Method, where does Cash Flow from Operating Activities start?",
      [
        "Net Profit before tax and extraordinary items",
        "Gross Sales revenue directly",
        "Total Share Capital",
        "Closing Cash balance"
      ],
      "Indirect method adjusts Net Profit for non-cash items (like depreciation) and working capital changes."
    ],
    [
      "Purchasing new factory machinery for cash appears under which Cash Flow section?",
      [
        "Investing Activities",
        "Operating Activities",
        "Financing Activities",
        "Non-cash Footnotes"
      ],
      "Acquiring or disposing long-term fixed assets belongs to Investing Activities."
    ],
    [
      "Issuing equity shares or repaying long-term bank loans falls under:",
      [
        "Financing Activities",
        "Investing Activities",
        "Operating Activities",
        "Inventory Valuation"
      ],
      "Financing activities alter capital structure and borrowings."
    ]
  ],
  "acc:4": [
    [
      "Which financial decision deals with choosing long-term capital assets/projects?",
      [
        "Investment (Capital Budgeting) Decision",
        "Dividend Decision",
        "Petty Cash Reconciliation",
        "Trade Discounting"
      ],
      "Investment decisions allocate capital to long-term productive assets."
    ],
    [
      "What is the core principle of Time Value of Money?",
      [
        "A rupee today is worth more than the same rupee in the future due to earning potential",
        "Money loses zero value under inflation",
        "Future cash flows are always risk-free",
        "Compounding reduces future value"
      ],
      "Money received earlier can be invested to earn returns."
    ],
    [
      "Which formula calculates Future Value under annual compounding?",
      [
        "FV = PV * (1 + r)^n",
        "FV = PV / (1 + r)^n",
        "FV = PV * r / n",
        "FV = PV - n*r"
      ],
      "Compounding multiplies Present Value by (1 + r)^n."
    ],
    [
      "Which of the following is a Long-Term Source of Finance?",
      [
        "Debentures / Term Loans",
        "Trade Credit",
        "Bank Overdraft",
        "Commercial Paper"
      ],
      "Debentures and equity fund multi-year capital requirements."
    ],
    [
      "What trade-off must financial managers balance when holding high cash reserves?",
      [
        "Liquidity vs Profitability",
        "Revenue vs Depreciation",
        "Taxation vs Audit",
        "Journal vs Ledger"
      ],
      "High liquidity lowers insolvency risk but earns lower returns than productive investments."
    ]
  ],
  "java:0": [
    [
      "Which component executes Java .class bytecode on a specific operating system?",
      [
        "Java Virtual Machine (JVM)",
        "javac Source Formatter",
        "HTML DOM Parser",
        "SQLite Engine"
      ],
      "Each OS runs a JVM that interprets/JIT-compiles portable bytecode."
    ],
    [
      "What is the size of Java's `char` primitive type?",
      [
        "2 bytes (16-bit Unicode)",
        "1 byte",
        "4 bytes",
        "8 bytes"
      ],
      "Java uses 16-bit UTF-16 code units for char."
    ],
    [
      "Which bitwise operator fills leftmost vacated bits with 0 regardless of sign?",
      [
        ">>> (Unsigned Right Shift)",
        ">> (Signed Right Shift)",
        "<< (Left Shift)",
        "~ (Bitwise Complement)"
      ],
      ">>> performs logical zero-fill right shift."
    ],
    [
      "Which Java tool compiles `.java` source code into `.class` bytecode?",
      [
        "javac",
        "java",
        "javadoc",
        "jdb"
      ],
      "javac is the Java compiler; java launches the JVM."
    ],
    [
      "Which statement about local variables in Java methods is true?",
      [
        "They must be explicitly initialized before being read",
        "They default to 0 automatically",
        "They belong to the class globally",
        "They require the static modifier"
      ],
      "Java gives default values to fields, NOT to local method variables."
    ]
  ],
  "java:1": [
    [
      "What does `this()` inside a Java constructor do?",
      [
        "Invokes another overloaded constructor in the same class",
        "Calls the superclass destructor",
        "Creates a static singleton",
        "Terminates the JVM"
      ],
      "this(...) performs explicit constructor chaining within the same class."
    ],
    [
      "Why does Java disallow multiple inheritance of classes (`class C extends A, B`)?",
      [
        "To avoid the Diamond Problem ambiguity",
        "Because Java lacks objects",
        "To save RAM on pointers",
        "Because constructors cannot return values"
      ],
      "Java avoids method-resolution ambiguity by restricting classes to single inheritance and using interfaces."
    ],
    [
      "Which keyword calls a parent class's constructor or overridden method?",
      [
        "super",
        "this",
        "final",
        "static"
      ],
      "super refers to the immediate parent class."
    ],
    [
      "Where are `static` variables stored logically and shared across?",
      [
        "Belonging to the class itself, shared across all object instances",
        "Copied privately into every instance",
        "Destroyed when a loop ends",
        "Stored only inside constructors"
      ],
      "Static fields have one shared copy per class."
    ],
    [
      "When is a Java constructor called?",
      [
        "Automatically when an object is instantiated with `new`",
        "Only when System.gc() runs",
        "Manually after main() finishes",
        "Once during compilation"
      ],
      "Constructors initialize newly created objects."
    ]
  ],
  "java:2": [
    [
      "What characterizes Method Overloading in Java?",
      [
        "Same method name in the same class with different parameter lists",
        "Same signature in parent and child class",
        "Marking a method final",
        "Converting arrays to strings"
      ],
      "Overloading is resolved at compile time based on parameter types/counts."
    ],
    [
      "What effect does marking a Java class `final` have?",
      [
        "No other class can inherit (extend) from it",
        "All its objects become immutable automatically",
        "It cannot contain methods",
        "It becomes abstract"
      ],
      "A final class cannot be subclassed (for example, `java.lang.String`)."
    ],
    [
      "Why is `String` immutable in Java?",
      [
        "Security, thread-safety, and String Pool caching",
        "Because arrays are immutable in Java",
        "Strings cannot exceed 16 characters",
        "To disable garbage collection"
      ],
      "Immutability safely allows String interning and sharing across threads."
    ],
    [
      "What does a `Wrapper class` (e.g., `Integer`, `Double`) provide?",
      [
        "An object representation of a primitive type for collections and utility methods",
        "A faster alternative to CPU registers",
        "A GUI window frame",
        "Direct pointer arithmetic"
      ],
      "Java generics and Collections require object references rather than primitives."
    ],
    [
      "How is Method Overriding resolved in Java?",
      [
        "At runtime via dynamic method dispatch based on actual object type",
        "At compile time using return type only",
        "Using preprocessor macros",
        "Only when marked private"
      ],
      "Runtime polymorphism dispatches overridden methods using the runtime instance."
    ]
  ],
  "java:3": [
    [
      "Which access modifier grants visibility to the same package AND subclasses in other packages?",
      [
        "protected",
        "private",
        "default (package-private)",
        "sealed"
      ],
      "protected allows package access plus cross-package subclass access."
    ],
    [
      "How does an `interface` differ from an `abstract class` in Java?",
      [
        "A class can implement multiple interfaces, while extending at most one abstract class",
        "Interfaces can hold instance constructors",
        "Abstract classes cannot have concrete methods",
        "Interfaces cannot declare methods"
      ],
      "Interfaces support multiple inheritance of type contracts."
    ],
    [
      "Which statement achieves Encapsulation in Java?",
      [
        "Declaring fields private and exposing controlled public getters/setters",
        "Making every variable public static",
        "Using only static methods",
        "Removing all packages"
      ],
      "Encapsulation bundles data and hides direct internal state."
    ],
    [
      "What keyword declares a Java file's namespace at the very top of the file?",
      [
        "package",
        "import",
        "namespace",
        "module_id"
      ],
      "The package statement defines the class's package hierarchy."
    ],
    [
      "By default, fields declared inside a Java interface are:",
      [
        "public static final",
        "private transient",
        "protected volatile",
        "package-private mutable"
      ],
      "Interface fields are implicitly constants: public static final."
    ]
  ],
  "java:4": [
    [
      "Which exceptions must be either caught or declared with `throws` at compile time?",
      [
        "Checked exceptions (e.g., IOException)",
        "Unchecked RuntimeExceptions",
        "Errors like StackOverflowError only",
        "Syntax warnings"
      ],
      "Compiler verifies handling for checked exceptions."
    ],
    [
      "Why is implementing `Runnable` generally preferred over extending `Thread`?",
      [
        "It lets the class still extend another base class",
        "Runnable runs without a CPU",
        "Thread class has no run() method",
        "Runnable skips synchronization"
      ],
      "Because Java allows only single class inheritance, Runnable preserves inheritance flexibility."
    ],
    [
      "What does the `synchronized` keyword guarantee on a method or block?",
      [
        "Mutual exclusion via the object's intrinsic monitor lock",
        "Zero latency execution",
        "Automatic database commits",
        "Infinite thread priority"
      ],
      "Only one thread can hold an object's monitor lock at a time."
    ],
    [
      "In a nested try-catch structure, if the inner catch does not match the thrown exception:",
      [
        "Control propagates outward to enclosing catch blocks",
        "The exception is silently ignored",
        "The JVM immediately reboots",
        "finally is skipped"
      ],
      "Unmatched exceptions bubble up the try-catch stack."
    ],
    [
      "Which method pauses the currently executing thread for a specified millisecond duration without releasing monitor locks?",
      [
        "Thread.sleep(ms)",
        "Object.wait(ms)",
        "Thread.stop()",
        "System.exit(0)"
      ],
      "Thread.sleep() pauses execution while keeping held locks, unlike wait()."
    ]
  ],
  "nbca401:2": [
    [
      "Which Servlet lifecycle method runs only once when the servlet is first initialized?",
      [
        "init()",
        "service()",
        "doGet()",
        "destroy()"
      ],
      "init() executes once upon servlet load; service() handles each request."
    ],
    [
      "Which HTTP form method appends parameters to the request URL rather than the request body?",
      [
        "GET",
        "POST",
        "PUT",
        "DELETE"
      ],
      "GET encodes form inputs in the URL query string."
    ]
  ],
  "nbca402:2": [
    [
      "Which shortest-path algorithm works even with negative edge weights and detects negative cycles?",
      [
        "Bellman-Ford Algorithm",
        "Dijkstra's Algorithm",
        "Prim's Algorithm",
        "Binary Search"
      ],
      "Bellman-Ford relaxes all edges V-1 times and checks for negative-weight cycles."
    ]
  ],
  "nbca402:4": [
    [
      "A problem that is in NP and to which every problem in NP reduces in polynomial time is:",
      [
        "NP-Complete",
        "Linear-Time P",
        "Undecidable",
        "Constant O(1)"
      ],
      "NP-Complete problems are the hardest problems inside NP."
    ]
  ],
  "nbca404:0": [
    [
      "Why is Bresenham's line algorithm faster than DDA in hardware?",
      [
        "It uses pure integer arithmetic without floating-point rounding",
        "It draws 3D meshes directly",
        "It skips pixel clipping",
        "It requires GPU shaders"
      ],
      "Bresenham uses integer decision variables and bit shifts/additions."
    ]
  ],
  "nbca501:0": [
    [
      "Which OSI layer handles logical IP addressing and packet routing across networks?",
      [
        "Network Layer (Layer 3)",
        "Data Link Layer (Layer 2)",
        "Transport Layer (Layer 4)",
        "Session Layer (Layer 5)"
      ],
      "Layer 3 routes packets across internetworks."
    ]
  ],
  "nbca502:2": [
    [
      "Rejecting a true null hypothesis H0 is known as:",
      [
        "Type I Error (alpha)",
        "Type II Error (beta)",
        "Variance Inflation",
        "Overfitting"
      ],
      "Type I error is a false positive rejection of H0."
    ]
  ],
  "nbca503:1": [
    [
      "Which search strategy uses a heuristic function h(n) to guide exploration?",
      [
        "Informed / Heuristic Search (e.g., Best-First)",
        "Breadth-First Search (BFS)",
        "Depth-First Search (DFS)",
        "Linear Scan"
      ],
      "Heuristic search estimates distance to goal via h(n)."
    ]
  ],
  "nbca504:0": [
    [
      "Which element of the CIA triad ensures data has not been tampered with in transit or at rest?",
      [
        "Integrity",
        "Confidentiality",
        "Availability",
        "Jurisprudence"
      ],
      "Integrity protects against unauthorized modification."
    ]
  ],
  "nbca601:1": [
    [
      "Which supervised model predicts categorical class probabilities using the sigmoid function?",
      [
        "Logistic Regression",
        "Linear Regression",
        "K-Means Clustering",
        "PCA"
      ],
      "Logistic regression maps linear scores to [0,1] via sigmoid."
    ]
  ],
  "nbca601:3": [
    [
      "Which technique projects correlated high-dimensional features onto orthogonal components?",
      [
        "PCA (Principal Component Analysis)",
        "DBSCAN",
        "Bagging",
        "Naive Bayes"
      ],
      "PCA performs linear dimensionality reduction maximizing variance."
    ]
  ],
  "nbca602:2": [
    [
      "Which lossless compression algorithm builds variable-length prefix codes based on symbol frequency?",
      [
        "Huffman Coding",
        "JPEG Quantization",
        "MPEG Motion Compensation",
        "Sampling"
      ],
      "Huffman coding assigns shorter bit codes to frequent symbols."
    ]
  ],
  "nbca603:1": [
    [
      "In Earned Value Analysis (EVA), what does CPI = EV / AC measure?",
      [
        "Cost efficiency (Cost Performance Index)",
        "Schedule slack",
        "Lines of code per day",
        "Cyclomatic complexity"
      ],
      "CPI > 1 indicates the project is under budget."
    ]
  ]
};
