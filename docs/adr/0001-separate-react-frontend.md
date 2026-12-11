# Separate Next.js frontend over a Java REST API

The project is a Java project, but the required design system (v0 / shadcn/ui) is distributed as React and Tailwind components and can't be used as-is in server-rendered Java templates. We therefore split the app into a Spring Boot REST API (`backend/`) that owns all domain rules and data, and a Next.js + shadcn/ui frontend (`frontend/`) that only displays data and collects input. Both live in one repo. All business rules (validation, status changes, Benchmarks, Overdue calculation) live in Java, so the Java side is what gets graded.

## Considered Options

- **Spring Boot + Thymeleaf with only the design tokens**: one app, but every component would have to be ported to HTML by hand.
- **JavaFX desktop app**: only the colours and fonts would carry over.
