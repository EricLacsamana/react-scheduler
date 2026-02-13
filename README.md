# @ericlacsamana/react-scheduler

**A headless, high-performance React hook for building timeline schedulers.**

This library handles the complex logic (collision detection, time gaps, dragging math) so you can focus 100% on building your UI.

## Features

* **Headless:** You bring the UI components; we bring the math.
* **Smart Collisions:** Nodes "push" each other out of the way automatically.
* **Gap Filling:** We automatically tell you where the empty space is.
* **Performance:** Optimized for high-frequency updates (dragging/resizing).

---

## Installation

```bash npm install @ericlacsamana/react-scheduler

Quick Start

import { useScheduler } from '@ericlacsamana/react-scheduler';

const MyScheduler = () => {
  const { timeline, moveNode } = useScheduler({
    startAt: '2024-01-01T09:00:00Z',
    endAt: '2024-01-01T17:00:00Z',
    data: myTasks,
    toNode: (task) => ({
      instanceId: task.id,
      startAt: task.startDate,
      endAt: task.endDate
    })
  });

  return (
    <div>
      {timeline.map(slot => (
        <div key={slot.instanceId}>
          {slot.type === 'occupied' ? 'Task' : 'Free Time'}
        </div>
      ))}
    </div>
  );
};
```
## API Reference

### `useScheduler(config)`

The main hook to initialize your timeline logic.

#### Configuration Options

* **`startAt`** *(string)*
    The ISO timestamp for the start of your visible timeline.
    > *Example:* `"2024-01-01T08:00:00.000Z"`

* **`endAt`** *(string)*
    The ISO timestamp for the end of your visible timeline.

* **`data`** *(Array)*
    Your raw array of data objects (e.g., tasks, events, bookings).

* **`toNode`** *(Function)*
    A mapper function that tells the scheduler how to read your data.
    Must return an object with: `{ instanceId, startAt, endAt, isLocked? }`.

#### Return Values

The hook returns an object with the following properties:

* **`timeline`** *(Array)*
    The calculated list of slots. This includes both your data items **AND** the empty gaps between them, sorted chronologically.

* **`addNode(item)`** *(Function)*
    Adds a new item to the schedule.

* **`removeNode(id)`** *(Function)*
    Removes an item by its unique ID.

* **`moveNode(id, newStartAt)`** *(Function)*
    Moves an item to a new start time. **Note:** If it overlaps with another item, the other item will be pushed forward automatically.

* **`toggleLock(id)`** *(Function)*
    Locks a node in place so it cannot be pushed by other nodes during collision handling.

---

## The "Headless" Concept

Since this library does not render HTML, you are responsible for calculating the visual width and position of your items based on the time data provided by the hook.

**Formula for Width %:**
```javascript
(Item Duration / Total Timeline Duration) * 100

((Item Start - Timeline Start) / Total Timeline Duration) * 100
```