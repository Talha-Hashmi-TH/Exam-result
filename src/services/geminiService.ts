/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export async function analyzePerformance(studentName: string, marks: Record<string, number>, subjects: any[]) {
  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ studentName, marks, subjects }),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch analysis");
    }

    const data = await response.json();
    return data.analysis;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Keep up the hard work and focus on consistent improvement across all subjects.";
  }
}

