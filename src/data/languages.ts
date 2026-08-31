import { LanguageConfig, SupportedLanguage } from '../types';

export const LANGUAGES: Record<SupportedLanguage, LanguageConfig> = {
  java: {
    id: 'java',
    name: 'Java',
    version: 'OpenJDK 17 (LTS)',
    icon: '☕',
    monacoLanguage: 'java',
    defaultFileName: 'Main.java',
    dockerImage: 'openjdk:17-slim',
    compileCommand: 'javac Main.java',
    runCommand: 'java Main',
    description: 'High-performance, object-oriented language running in an isolated Docker container.',
    docsUrl: 'https://docs.oracle.com/en/java/',
    defaultCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
        
        // Example: Reading input from stdin if provided
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNextLine()) {
            String input = scanner.nextLine();
            System.out.println("Standard Input Received: " + input);
        }
    }
}`,
    boilerplateCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`
  },

  python: {
    id: 'python',
    name: 'Python',
    version: 'Python 3.10',
    icon: '🐍',
    monacoLanguage: 'python',
    defaultFileName: 'main.py',
    dockerImage: 'python:3.10-slim',
    runCommand: 'python3 main.py',
    description: 'Interpreted, dynamic language with standard library support and fast scripting.',
    docsUrl: 'https://docs.python.org/3/',
    defaultCode: `# Python 3.10 Code Execution
import sys

def main():
    print("Hello, World!")
    
    # Read stdin if available
    lines = sys.stdin.read().splitlines()
    if lines:
        print(f"Standard Input Received: {lines}")

if __name__ == "__main__":
    main()
`,
    boilerplateCode: `def main():
    print("Hello, World!")

if __name__ == "__main__":
    main()
`
  },

  cpp: {
    id: 'cpp',
    name: 'C++',
    version: 'GCC 11.2 (C++20)',
    icon: '⚡',
    monacoLanguage: 'cpp',
    defaultFileName: 'main.cpp',
    dockerImage: 'gcc:11.2',
    compileCommand: 'g++ -O2 -std=c++20 main.cpp -o main',
    runCommand: './main',
    description: 'Compiled, high-performance systems language with full C++20 support.',
    docsUrl: 'https://en.cppreference.com/w/cpp',
    defaultCode: `#include <iostream>
#include <vector>
#include <string>

using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    
    // Check if stdin has data
    string input;
    if (cin >> input) {
        cout << "Standard Input Received: " << input << endl;
    }
    
    return 0;
}
`,
    boilerplateCode: `#include <iostream>

using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}
`
  },

  c: {
    id: 'c',
    name: 'C',
    version: 'GCC 11.2 (C17)',
    icon: '⚙️',
    monacoLanguage: 'c',
    defaultFileName: 'main.c',
    dockerImage: 'gcc:11.2',
    compileCommand: 'gcc -O2 main.c -o main',
    runCommand: './main',
    description: 'Standard C language with low-level memory efficiency and raw speed.',
    docsUrl: 'https://en.cppreference.com/w/c',
    defaultCode: `#include <stdio.h>

int main() {
    printf("Hello, World!\\n");
    return 0;
}
`,
    boilerplateCode: `#include <stdio.h>

int main() {
    printf("Hello, World!\\n");
    return 0;
}
`
  },

  javascript: {
    id: 'javascript',
    name: 'JavaScript',
    version: 'Node.js 18.x (Alpine)',
    icon: '🟨',
    monacoLanguage: 'javascript',
    defaultFileName: 'index.js',
    dockerImage: 'node:18-alpine',
    runCommand: 'node index.js',
    description: 'Modern asynchronous JavaScript running in isolated V8 engine runtime.',
    docsUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
    defaultCode: `// JavaScript (Node.js 18.x)
console.log("Hello, World!");

// Sample calculation
const fibonacci = (n) => {
  const sequence = [0, 1];
  for (let i = 2; i < n; i++) {
    sequence.push(sequence[i - 1] + sequence[i - 2]);
  }
  return sequence;
};

console.log("Fibonacci sequence (10):", fibonacci(10).join(", "));
`,
    boilerplateCode: `console.log("Hello, World!");
`
  },

  typescript: {
    id: 'typescript',
    name: 'TypeScript',
    version: 'TypeScript 5.x / Node 18',
    icon: '🔷',
    monacoLanguage: 'typescript',
    defaultFileName: 'index.ts',
    dockerImage: 'node:18-alpine',
    compileCommand: 'tsc index.ts',
    runCommand: 'node index.js',
    description: 'Typed superset of JavaScript compiling to clean, modern JavaScript.',
    docsUrl: 'https://www.typescriptlang.org/docs/',
    defaultCode: `// TypeScript 5.x
interface User {
  id: number;
  name: string;
  role: string;
}

function greet(user: User): string {
  return \`Welcome, \${user.name} (\${user.role}) to Phoenix Compiler!\`;
}

const currentUser: User = {
  id: 101,
  name: "Developer",
  role: "Software Engineer"
};

console.log(greet(currentUser));
`,
    boilerplateCode: `console.log("Hello, World!");
`
  },

  go: {
    id: 'go',
    name: 'Go',
    version: 'Go 1.20',
    icon: '🐹',
    monacoLanguage: 'go',
    defaultFileName: 'main.go',
    dockerImage: 'golang:1.20-alpine',
    runCommand: 'go run main.go',
    description: 'Fast, concurrent, compiled language created by Google.',
    docsUrl: 'https://go.dev/doc/',
    defaultCode: `package main

import (
	"fmt"
)

func main() {
	fmt.Println("Hello, World!")
}
`,
    boilerplateCode: `package main

import "fmt"

func main() {
	fmt.Println("Hello, World!")
}
`
  },

  rust: {
    id: 'rust',
    name: 'Rust',
    version: 'Rust 1.70',
    icon: '🦀',
    monacoLanguage: 'rust',
    defaultFileName: 'main.rs',
    dockerImage: 'rust:1.70-slim',
    compileCommand: 'rustc main.rs -o main',
    runCommand: './main',
    description: 'Blazingly fast, memory-safe language with zero-cost abstractions.',
    docsUrl: 'https://doc.rust-lang.org/',
    defaultCode: `fn main() {
    println!("Hello, World!");
}
`,
    boilerplateCode: `fn main() {
    println!("Hello, World!");
}
`
  },

  ruby: {
    id: 'ruby',
    name: 'Ruby',
    version: 'Ruby 3.2',
    icon: '💎',
    monacoLanguage: 'ruby',
    defaultFileName: 'main.rb',
    dockerImage: 'ruby:3.2-alpine',
    runCommand: 'ruby main.rb',
    description: 'A dynamic, open-source programming language with a focus on simplicity.',
    docsUrl: 'https://www.ruby-lang.org/en/documentation/',
    defaultCode: `puts "Hello, World!"
`,
    boilerplateCode: `puts "Hello, World!"
`
  },

  php: {
    id: 'php',
    name: 'PHP',
    version: 'PHP 8.2',
    icon: '🐘',
    monacoLanguage: 'php',
    defaultFileName: 'index.php',
    dockerImage: 'php:8.2-cli-alpine',
    runCommand: 'php index.php',
    description: 'Popular general-purpose scripting language suited for server-side development.',
    docsUrl: 'https://www.php.net/docs.php',
    defaultCode: `<?php
echo "Hello, World!\\n";
?>
`,
    boilerplateCode: `<?php
echo "Hello, World!\\n";
?>
`
  }
};

export const CODE_TEMPLATES: Array<{
  name: string;
  language: SupportedLanguage;
  category: 'Basics' | 'Algorithms' | 'Data Structures' | 'I/O & Streams';
  code: string;
}> = [
  {
    name: 'Binary Search',
    language: 'java',
    category: 'Algorithms',
    code: `import java.util.*;

public class Main {
    public static int binarySearch(int[] arr, int target) {
        int left = 0, right = arr.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] numbers = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
        int target = 23;
        int index = binarySearch(numbers, target);
        System.out.println("Array: " + Arrays.toString(numbers));
        System.out.println("Target: " + target);
        System.out.println("Found at Index: " + index);
    }
}`
  },
  {
    name: 'Two Sum Problem',
    language: 'python',
    category: 'Algorithms',
    code: `def two_sum(nums, target):
    lookup = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in lookup:
            return [lookup[complement], i]
        lookup[num] = i
    return []

if __name__ == "__main__":
    nums = [2, 7, 11, 15]
    target = 9
    result = two_sum(nums, target)
    print(f"Nums: {nums}")
    print(f"Target: {target}")
    print(f"Indices: {result} -> Values: {nums[result[0]]} + {nums[result[1]]} = {target}")
`
  },
  {
    name: 'LRU Cache Simulation',
    language: 'javascript',
    category: 'Data Structures',
    code: `class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.cache = new Map();
  }

  get(key) {
    if (!this.cache.has(key)) return -1;
    const value = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }
    this.cache.set(key, value);
  }
}

const lru = new LRUCache(2);
lru.put(1, "Page 1");
lru.put(2, "Page 2");
console.log("Get 1:", lru.get(1)); // returns "Page 1"
lru.put(3, "Page 3");              // evicts key 2
console.log("Get 2 (evicted):", lru.get(2)); // returns -1
console.log("Get 3:", lru.get(3)); // returns "Page 3"
`
  },
  {
    name: 'Standard I/O Interactive Reader',
    language: 'java',
    category: 'I/O & Streams',
    code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        System.out.println("Phoenix Compiler I/O Test");
        System.out.println("-------------------------");
        
        if (scanner.hasNext()) {
            String name = scanner.next();
            int age = scanner.hasNextInt() ? scanner.nextInt() : 25;
            System.out.printf("Hello %s, you are %d years old!%n", name, age);
        } else {
            System.out.println("No input detected in STDIN. Try passing input in the I/O tab!");
        }
    }
}`
  },
  {
    name: 'Fast I/O & Sorting',
    language: 'cpp',
    category: 'Algorithms',
    code: `#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    vector<int> nums = {45, 12, 85, 32, 89, 39, 69, 44, 42, 1, 6, 8};
    cout << "Unsorted array: ";
    for (int x : nums) cout << x << " ";
    cout << "\\n";

    sort(nums.begin(), nums.end());

    cout << "Sorted array:   ";
    for (int x : nums) cout << x << " ";
    cout << "\\n";

    return 0;
}
`
  }
];
