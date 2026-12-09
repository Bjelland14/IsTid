
## IsTid – ledig is på to sekunder
Litt info om IsTid

# Problemet
Bookingsystemene i ishallene er laget for de som administrerer istid. For spillere og publikum er det tungvint å finne ut om isen er ledig. I tillegg står mye istid tom når klubber avlyser treninger, fordi ingen andre vet at den er ledig.

## Løsningen
IsTid har tre kjernefunksjoner:

 - Isvarsel: Velg ishall og dato, og se med én gang hvilke tider som er ledige, opptatte eller nylig frigitt.
 - Restis: Klubber kan frigi istid de ikke skal bruke. Tiden vises for alle og kan bookes av andre.
 - Varsle meg: Brukere kan be om å få beskjed hvis en opptatt tid blir ledig. (Backend ferdig, frontend under arbeid.)

Spond tar seg av laget. IsTid tar seg av isen.

## Teknisk

- Backend: C# og ASP.NET Core Web API (.NET 10) med Minimal API
- Database: Entity Framework Core med SQLite, migreringer og relasjoner (ishaller → isflater → bookinger)
- Frontend: React og TypeScript (Vite), med ESLint
- Full CRUD med validering og riktige HTTP-statuskoder (400, 404, 409)

## Det jeg er mest fornøyd med

- Dobbeltbooking-sjekken: To bookinger på samme isflate kan ikke overlappe. Regelen er at ett tidsrom starter før det andre  slutter og slutter etter at det andre starter. Ved endring hopper bookingen over seg selv.

-Isvarsel-algoritmen: Jeg går gjennom dagen med en peker fra åpning til stenging og deler den i ledige og opptatte tidsrom.En    andre runde markerer frigitt tid som Restis.

-Varsler lagres i samme transaksjon som frigivelsen av bookingen, så de kan aldri komme ut av takt.

-Universell utforming fra start: Status vises med både farge og tekst, overskriftene følger riktig hierarki, og feilmeldinger    
 leses opp av skjermlesere.

-React uten unødvendige renders: Lastestatus er avledet fra state i stedet for å settes i en effect, og gamle svar ignoreres for 
 å unngå race conditions.