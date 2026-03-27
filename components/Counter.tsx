"use client";
import { useCounterStore } from "@/stores/counter-store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Counter() {
  const { count, increment, decrement } = useCounterStore();
  return (
    <Card className="p-6">
      <h2 className="text-2xl">Count: {count}</h2>
      <div className="flex gap-4 mt-4">
        <Button onClick={decrement}>-</Button>
        <Button onClick={increment}>+</Button>
      </div>
    </Card>
  );
}
