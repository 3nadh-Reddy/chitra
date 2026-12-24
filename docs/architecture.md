# Architecture

## Three tiers

| Tier | Project | Holds |
|---|---|---|
| Presentation | `FreightAudit.Api` (and `frontend/`) | Controllers, middleware, Swagger, Hangfire host, composition root |
| Business | `FreightAudit.Business` | Domain types, commands, queries, handlers, validators, jobs, repository interfaces |
| Data | `FreightAudit.Data` | Dapper repositories, connection factory, SQL scripts |

`Business` references neither of the others. It declares the repository interfaces and `Data` implements them. `Api` references `Data` only to register it.

## CQRS

Controllers call `IDispatcher.SendAsync` for commands and `IDispatcher.QueryAsync` for queries. Each request has one handler and passes through two behaviors in order: logging, then validation. Commands use a write repository and queries a read repository. Both sides share one database.

The dispatcher is part of this repository (`Business/Messaging`), so there is no mediator library dependency.

## Adding a feature

Follow `Carriers`:

1. `Business/Features/<Feature>/Commands|Queries/<Name>/`: the request, its handler and, for commands, a validator. Handlers and validators are registered automatically.
2. Read and write repository interfaces in the feature folder.
3. Implementations in `Data/Repositories`, registered in `Data/DependencyInjection.cs`.
4. A controller in `Api/Controllers`.
5. `frontend/src/features/<feature>/`: API calls and pages, with a route in `App.tsx`.

## Errors

| Exception | Response |
|---|---|
| `ValidationException` | 400 with per-field messages |
| `NotFoundException` | 404 |
| `ConflictException` | 409 |
| anything else | 500, details logged and not returned |

Every response carries `X-Correlation-ID`, which also appears on the matching log lines.

## Background jobs

Job classes live in `Business/Jobs` and are scheduled in `Api/Program.cs`. `HeartbeatJob` is a placeholder.

## Before any shared deployment

The API has no authentication. Add it before exposing the application beyond a local machine.
