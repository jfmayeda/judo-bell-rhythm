# Judo SchoolBell - Product Requirements Document

## Product Vision

A purpose-built class manager and timer application for Silicon Valley Judo instructors, eliminating timing distractions during martial arts instruction.

## Problem Statement

Judo instructors need to track multiple class sections (warmup, newaza, tachiwaza, randori) but constantly checking clocks disrupts teaching flow. Existing timer apps require manual intervention and don't support the structured schedule format needed for judo classes.

## Target Users

- **Primary**: SVJ instructors running structured judo classes
- **Secondary**: Students benefiting from consistent, predictable class timing

## Core Features

### Automatic Timer Operation

- Zero manual intervention after startup
- Sections run on schedule automatically
- No pause/override functionality by design

### Schedule Management

- Multiple schedule groups (Standard, Tournament, etc.)
- Day-of-week assignment for auto-loading
- Active schedule designation
- Duration-based time entry with auto-calculation

### Data Portability

- Export one versioned JSON file containing every saved group and class, including sections, durations, ordering, active group, bell choices and toggles.
- Import compatible JSON after validating the entire file and confirming replacement of all current data. Invalid files do not modify saved schedules.
- Empty groups and empty configurations are supported. Export includes saved edits only; unsaved edits must be saved first.
- Show a dismissible popup on the next visit asking users to export before the move from Lovable to Vercel. Closing it or exporting remembers dismissal in this browser. The destination address is not yet available.
- Browser-local schedules do not transfer automatically between hosts; users download on the old site and import on the new site.
- Backup files contain configuration only, not audio assets or permissions.

### Audio System

- Differentiated warning vs end bells
- Multiple bell sounds (Classic, School, Gong, Chime, Boxing, Loud School Bell)
- Per-schedule bell configuration (warning bell + end bell)
- 2-minute audio warning (configurable)
- 5-minute visual-only warning

### Visual Display

- Large, distance-readable clock (12-hour format)
- Red flashing in final 2 minutes
- 5-minute countdown display
- Current section progress bar
- Section color indicators

## Tech Stack

- React + TypeScript + Vite
- IndexedDB for offline persistence
- Web Audio API for synthesized sounds
- Tailwind CSS + Framer Motion
- shadcn/ui components

## Design Principles

- Offline-first architecture
- Distance-optimized visibility
- Zero-distraction operation
- SVJ brand consistency
