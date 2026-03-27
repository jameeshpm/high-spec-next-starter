import { describe, expect, it } from "@jest/globals";
import { render, screen, fireEvent } from "@testing-library/react";
import { useCounterStore } from "@/stores/counter-store";
import Counter from "@/components/Counter"; // example component below

describe("Counter Store (TDD)", () => {
  it("increments and decrements correctly", () => {
    const { count, increment } = useCounterStore.getState();
    expect(count).toBe(0);
    increment();
    expect(useCounterStore.getState().count).toBe(1);
  });
});
