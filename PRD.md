# Product Requirements Document (PRD)

**Game Title (Working):** *Leaf Blower Wars*

## 1. Overview

A local 2-player competitive game built in **JavaScript with Canvas
2D**. Each player controls a circular "leaf blower" and competes to blow
leaves into the opponent's half of the screen within 60 seconds.

## 2. Objectives

-   Create a simple but fun **head-to-head game** playable on a single
    computer.\
-   Core MVP: two controllable player characters, leaves spawning on the
    field, scoring system, and a 60-second timer.\
-   Win condition: the player who has fewer leaves on their side at the
    end of the round wins.

## 3. Gameplay Mechanics

### Player Controls

-   **Player 1 (Blue):**
    -   Rotate continuously when idle.\
    -   **Move Forward:** Space Bar → moves forward in the current
        facing direction until released or until colliding with a wall.
-   **Player 2 (Red):**
    -   Same rules as Player 1.\
    -   **Move Forward:** Enter Key.

### Leafblower Effect

-   Each player projects a **cone of air** from the front of their
    circle.\
-   Any leaves inside the cone are pushed forward in that direction.\
-   Air effect only applies while the player is moving (key held down).

### Field Rules

-   Top-down 2D rectangular arena divided vertically:
    -   **Left side = Player 1's side.**\
    -   **Right side = Player 2's side.**\
-   Both players can move freely across the entire map.

### Objective

-   Players try to **blow leaves into the opponent's half**.\
-   At the end of **60 seconds**, the game counts how many leaves are on
    each side.\
-   **Winner:** the player with fewer leaves on their half.

### Win/Loss Conditions

-   **Win:** Opponent has more leaves.\
-   **Loss:** You have more leaves.\
-   **Draw:** Equal leaves.

## 4. Technical Requirements

-   **Language/Framework:** JavaScript with Canvas 2D API.\
-   **Platform:** Web browser, single computer.\
-   **Input:** Keyboard (Space Bar for Player 1, Enter for Player 2).\
-   **Physics:**
    -   Players move with simple constant velocity until key release or
        wall collision.\
    -   Leaves are small circles that respond to player airflow cones.

## 5. Assets & Style Guide

-   **Graphics:**
    -   Players: colored circles (Blue = P1, Red = P2).\
    -   Leaves: small green circles.\
    -   Arena: rectangular outline with visible vertical divider line.\
-   **UI:**
    -   Timer displayed at top center.\
    -   Leaf counts displayed top left (P1) and top right (P2).\
    -   End screen showing winner and final score.\
-   **Sound (optional MVP):**
    -   Simple "whoosh" when blowing.\
    -   Bell sound when timer ends.

## 6. Stretch Goals (Optional)

-   Random hazards or obstacles in the arena.\
-   Power-ups (bigger cone, speed boost, leaf magnet).\
-   Multiple rounds with cumulative scoring.\
-   Animated leaves with wind-like motion.
