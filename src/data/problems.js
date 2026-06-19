export const problems = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    category: 'Arrays & Hashing',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return *indices of the two numbers such that they add up to \`target\`*.

You may assume that each input would have ***exactly* one solution**, and you may not use the *same* element twice.

You can return the answer in any order.

### Example 1:
**Input:** nums = [2,7,11,15], target = 9  
**Output:** [0,1]  
**Explanation:** Because nums[0] + nums[1] == 9, we return [0, 1].

### Example 2:
**Input:** nums = [3,2,4], target = 6  
**Output:** [1,2]

### Example 3:
**Input:** nums = [3,3], target = 6  
**Output:** [0,1]

### Constraints:
* \`2 <= nums.length <= 10^4\`
* \`-10^9 <= nums[i] <= 10^9\`
* \`-10^9 <= target <= 10^9\`
* **Only one valid answer exists.**`,
    starterTemplates: {
      javascript: `function twoSum(nums, target) {
  // Write your code here
  
}`,
      python: `def two_sum(nums, target):
    # Write your code here
    pass`
    },
    testCases: [
      {
        args: [[2, 7, 11, 15], 9],
        expected: [0, 1],
        expectedStr: '[0,1]'
      },
      {
        args: [[3, 2, 4], 6],
        expected: [1, 2],
        expectedStr: '[1,2]'
      },
      {
        args: [[3, 3], 6],
        expected: [0, 1],
        expectedStr: '[0,1]'
      }
    ],
    validator: `
      const userFn = new Function('return ' + code)();
      const results = [];
      const testCases = ${JSON.stringify([
        { input: [[2, 7, 11, 15], 9], expected: [0, 1] },
        { input: [[3, 2, 4], 6], expected: [1, 2] },
        { input: [[3, 3], 6], expected: [0, 1] }
      ])};
      
      let passedAll = true;
      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        try {
          const res = userFn(tc.input[0], tc.input[1]);
          const isCorrect = Array.isArray(res) && 
            ((res[0] === tc.expected[0] && res[1] === tc.expected[1]) || 
             (res[0] === tc.expected[1] && res[1] === tc.expected[0]));
          results.push({
            index: i + 1,
            input: JSON.stringify(tc.input),
            expected: JSON.stringify(tc.expected),
            actual: JSON.stringify(res),
            status: isCorrect ? 'PASS' : 'FAIL'
          });
          if (!isCorrect) passedAll = false;
        } catch (err) {
          results.push({
            index: i + 1,
            input: JSON.stringify(tc.input),
            expected: JSON.stringify(tc.expected),
            actual: err.message,
            status: 'ERROR'
          });
          passedAll = false;
        }
      }
      return { passedAll, results };
    `
  },
  {
    id: 'valid-palindrome',
    title: 'Valid Palindrome',
    difficulty: 'Easy',
    category: 'Strings',
    description: `A phrase is a **palindrome** if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.

Given a string \`s\`, return \`true\` *if it is a **palindrome**, or \`false\` otherwise*.

### Example 1:
**Input:** s = "A man, a plan, a canal: Panama"  
**Output:** true  
**Explanation:** "amanaplanacanalpanama" is a palindrome.

### Example 2:
**Input:** s = "race a car"  
**Output:** false  
**Explanation:** "raceacar" is not a palindrome.

### Example 3:
**Input:** s = " "  
**Output:** true  
**Explanation:** s is an empty string "" after removing non-alphanumeric characters. Since an empty string reads the same forward and backward, it is a palindrome.`,
    starterTemplates: {
      javascript: `function isPalindrome(s) {
  // Write your code here
  
}`,
      python: `def is_palindrome(s):
    # Write your code here
    pass`
    },
    testCases: [
      {
        args: ["A man, a plan, a canal: Panama"],
        expected: true,
        expectedStr: 'true'
      },
      {
        args: ["race a car"],
        expected: false,
        expectedStr: 'false'
      },
      {
        args: [" "],
        expected: true,
        expectedStr: 'true'
      }
    ],
    validator: `
      const userFn = new Function('return ' + code)();
      const results = [];
      const testCases = ${JSON.stringify([
        { input: ["A man, a plan, a canal: Panama"], expected: true },
        { input: ["race a car"], expected: false },
        { input: [" "], expected: true }
      ])};
      
      let passedAll = true;
      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        try {
          const res = userFn(tc.input[0]);
          const isCorrect = res === tc.expected;
          results.push({
            index: i + 1,
            input: JSON.stringify(tc.input),
            expected: JSON.stringify(tc.expected),
            actual: JSON.stringify(res),
            status: isCorrect ? 'PASS' : 'FAIL'
          });
          if (!isCorrect) passedAll = false;
        } catch (err) {
          results.push({
            index: i + 1,
            input: JSON.stringify(tc.input),
            expected: JSON.stringify(tc.expected),
            actual: err.message,
            status: 'ERROR'
          });
          passedAll = false;
        }
      }
      return { passedAll, results };
    `
  },
  {
    id: 'longest-substring',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Medium',
    category: 'Sliding Window',
    description: `Given a string \`s\`, find the length of the **longest substring** without repeating characters.

### Example 1:
**Input:** s = "abcabcbb"  
**Output:** 3  
**Explanation:** The answer is "abc", with the length of 3.

### Example 2:
**Input:** s = "bbbbb"  
**Output:** 1  
**Explanation:** The answer is "b", with the length of 1.

### Example 3:
**Input:** s = "pwwkew"  
**Output:** 3  
**Explanation:** The answer is "wke", with the length of 3. Note that the answer must be a substring, "pwke" is a subsequence and not a substring.`,
    starterTemplates: {
      javascript: `function lengthOfLongestSubstring(s) {
  // Write your code here
  
}`,
      python: `def length_of_longest_substring(s):
    # Write your code here
    pass`
    },
    testCases: [
      {
        args: ["abcabcbb"],
        expected: 3,
        expectedStr: '3'
      },
      {
        args: ["bbbbb"],
        expected: 1,
        expectedStr: '1'
      },
      {
        args: ["pwwkew"],
        expected: 3,
        expectedStr: '3'
      }
    ],
    validator: `
      const userFn = new Function('return ' + code)();
      const results = [];
      const testCases = ${JSON.stringify([
        { input: ["abcabcbb"], expected: 3 },
        { input: ["bbbbb"], expected: 1 },
        { input: ["pwwkew"], expected: 3 }
      ])};
      
      let passedAll = true;
      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        try {
          const res = userFn(tc.input[0]);
          const isCorrect = res === tc.expected;
          results.push({
            index: i + 1,
            input: JSON.stringify(tc.input),
            expected: JSON.stringify(tc.expected),
            actual: JSON.stringify(res),
            status: isCorrect ? 'PASS' : 'FAIL'
          });
          if (!isCorrect) passedAll = false;
        } catch (err) {
          results.push({
            index: i + 1,
            input: JSON.stringify(tc.input),
            expected: JSON.stringify(tc.expected),
            actual: err.message,
            status: 'ERROR'
          });
          passedAll = false;
        }
      }
      return { passedAll, results };
    `
  }
];
