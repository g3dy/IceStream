// Catalog content captured from the source home page.
export type Slide = { id: string; title: string; logo: string; backdrop: string; rating: string; year: string; cert: string; runtime: string; overview: string };
export type Title = { title: string; year: string; rating: string | null; poster: string | null; id?: number; type?: "movie" | "tv"; backdrop?: string | null; overview?: string };
export type Rail = { title: string; more: string | null; ranked: boolean; picker: boolean; items: Title[] };
export type Service = { name: string; slug: string; logo: string };

/** Static preview build (hosted page): images ship beside the page and only one size of each exists. */
export const PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1";

export const tmdb = (path: string, size = "w342") => {
  if (PREVIEW) return `img/${path.split("/").pop()}`;
  return /^https?:\/\//.test(path) ? path : `https://image.tmdb.org/t/p/${size}/${path.replace(/^\//, "")}`;
};

export const SLIDES: Slide[] = [
 {
  "id": "1170608",
  "title": "Dune: Part Three",
  "logo": "oMAcqZReIpMm5SIH02bNuIdyIU0.png",
  "backdrop": "Ab0xvjvnZIbqKUItfX08jf1qH17.jpg",
  "rating": "5.9",
  "year": "2026",
  "cert": "PG-13",
  "runtime": "2h 31m",
  "overview": "Nearly two decades after he seized control of the Imperium, Paul Atreides is now a ruthless Emperor, and must face the consequences of his reign as old allies return, terrifying new threats emerge, and betrayal lurks in every shadow. Haunted by visions of Imperial collapse and the reappearance of his long-lost love, Paul is drawn into a sweeping conspiracy, with Chani at the heart of its unfolding mystery. As enemies close in, Paul must confront the true cost of power and the fate of those he loves the most."
 },
 {
  "id": "1286656",
  "title": "I Play Rocky",
  "logo": "hN2wGKbEOmWSduRIdgT05CGVZ8m.png",
  "backdrop": "1lnnjBCRLZzKRhQipK5zm61YkPe.jpg",
  "rating": "8.3",
  "year": "2026",
  "cert": "PG-13",
  "runtime": "2h 8m",
  "overview": "A struggling actor with a partially paralyzed face and a speech impediment writes a script that a big movie studio wants to buy, but he refuses to sell it unless he gets to play the lead. Turning down an offer of life-changing money, he instead works for pennies to get the movie made with himself in the starring role."
 },
 {
  "id": "1515392",
  "title": "Bad Day",
  "logo": "w5bdZywMRQNZioxieecRuKkyvyH.png",
  "backdrop": "a1Vxv9ExM4LyyQukguWqlQrx8xe.jpg",
  "rating": "6.1",
  "year": "2026",
  "cert": "PG-13",
  "runtime": "1h 43m",
  "overview": "On one of the worst and wildest days of her life, single mom Joy fights to keep one little promise to her daughter."
 },
 {
  "id": "969681",
  "title": "Spider-Man: Brand New Day",
  "logo": "dGMb0iSnNp7UMAHkKX63Kh6AJvy.png",
  "backdrop": "r08LxMJCbf1SiJIWeyH9aJmdqwC.jpg",
  "rating": "8.4",
  "year": "2026",
  "cert": "PG-13",
  "runtime": "2h 25m",
  "overview": "Fighting crime full-time as Spider-Man in a world that doesn't remember him—and the pressure of seeing his old friends move on without him—sparks a change in Peter Parker he may not have the power to control. But that transformation might also be the only thing that can stop a shocking new threat to the city and those he loves - a powerful villain no one can even see."
 },
 {
  "id": "1381273",
  "title": "Paper Tiger",
  "logo": "7XNW7hycEZzknkmhukJiGeBcqgH.png",
  "backdrop": "7QshsnWS3NIZp60qMgcYm1C6dxm.jpg",
  "rating": "7.0",
  "year": "2026",
  "cert": "R",
  "runtime": "1h 55m",
  "overview": "Two brothers become entangled in a scheme that turns out to be too good to be true. As they try to navigate their way through the dangerous world of the Russian mafia, family bonds begin to fray with life-altering consequences."
 },
 {
  "id": "1400940",
  "title": "Clayface",
  "logo": "z2BW35kSA4QZrqs2LO5UpADoUWM.png",
  "backdrop": "egKlexikp6Gty2xgd7TacPnS3oF.jpg",
  "rating": "7.7",
  "year": "2026",
  "cert": "R",
  "runtime": "1h 49m",
  "overview": "Matt Hagen's meteoric rise from Gotham street kid to Hollywood leading man is tragically cut short when a local crime boss's actions leave him horribly disfigured. Abandoned by his team and with nothing left, Matt seeks out a cutting edge treatment that miraculously returns him to his former self… but also unexpectedly affects his grip on reality, spiraling him down a destructive path of all-consuming revenge."
 },
 {
  "id": "1623160",
  "title": "Proxies",
  "logo": "hGE4ePHPNUHPJBtBusDB0q1tzyN.png",
  "backdrop": "o8lwVSOsDpSrnxPi3C10lx1bPj3.jpg",
  "rating": "8.0",
  "year": "2026",
  "cert": "R",
  "runtime": "2h 6m",
  "overview": "A man walks into a police station with a confession, but soon reveals a larger scheme that sets off a twisted game connected to an impossible murder."
 }
];

export const SERVICES: Service[] = [
 {
  "name": "Netflix",
  "slug": "netflix",
  "logo": "rK1KljqmbvO9HQa1PBFLILWah72.png"
 },
 {
  "name": "Prime Video",
  "slug": "prime-video",
  "logo": "gMZdpavHmxFNnLpMHwVxfqeux2g.png"
 },
 {
  "name": "Disney+",
  "slug": "disney-plus",
  "logo": "5eZ872CghnHFLB1j8grszbrx0dx.png"
 },
 {
  "name": "HBO Max",
  "slug": "hbo-max",
  "logo": "skypuy7SXuugIQeYg0IglmzoKaS.png"
 },
 {
  "name": "Hulu",
  "slug": "hulu",
  "logo": "44uAnmSqvA4yBOdbPWN8YgQHjWm.png"
 },
 {
  "name": "Apple TV",
  "slug": "apple-tv",
  "logo": "v9SnyvYt0U3KGgBH3Sbh3z4yODe.png"
 },
 {
  "name": "Paramount+",
  "slug": "paramount-plus",
  "logo": "4N4BMd0Mm0kHAmF7RZgL5lW3cwc.png"
 },
 {
  "name": "Peacock",
  "slug": "peacock",
  "logo": "a1UIdq5BrkcAxnxcUhFsNbXnxeu.png"
 },
 {
  "name": "Crunchyroll",
  "slug": "crunchyroll",
  "logo": "uFL3c4Cq8M6WoLymlC5Y8bmGytV.png"
 }
];

export const RAILS: Rail[] = [
 {
  "title": "Top 10 Today",
  "more": null,
  "ranked": true,
  "picker": false,
  "items": [
   {
    "title": "The Odyssey",
    "year": "2026",
    "rating": "8.0",
    "poster": "5rhTDKUhPYvpdQIijFIs5VoWsON.jpg"
   },
   {
    "title": "Wildwood",
    "year": "2026",
    "rating": "8.3",
    "poster": "snFM00mpNAfUzUtkdEW0uDEvXA0.jpg"
   },
   {
    "title": "FROM",
    "year": "2022",
    "rating": "8.5",
    "poster": "pRtJagIxpfODzzb0T0NAvZSzErC.jpg"
   },
   {
    "title": "Resident Evil",
    "year": "2026",
    "rating": "7.5",
    "poster": "gAgWJhUSQWCgtKR8170nMkYlBda.jpg"
   },
   {
    "title": "The Man with the Bag",
    "year": "2026",
    "rating": "6.6",
    "poster": "s5nq2q5tB9N0nUYsZE9LR1BuQw6.jpg"
   },
   {
    "title": "Signal",
    "year": "2016",
    "rating": "8.1",
    "poster": "9icDiP3TCTade5zGO6BizxaIp1o.jpg"
   },
   {
    "title": "Dexter: Resurrection",
    "year": "2025",
    "rating": "8.5",
    "poster": "o2Oyi3boT100bY5kCP4MBiTeetO.jpg"
   },
   {
    "title": "How to Rob a Bank",
    "year": "2026",
    "rating": "6.7",
    "poster": "ifYDZkr2qkHFz87TNVvlxajOxl5.jpg"
   },
   {
    "title": "The Body",
    "year": "2026",
    "rating": "8.0",
    "poster": "zleCYDRbW5mKwgZwVK4SNIrKXWx.jpg"
   },
   {
    "title": "Obsession",
    "year": "2026",
    "rating": "8.1",
    "poster": "bRwnj8WEKBCvmfeUNOukJPwB43K.jpg"
   }
  ]
 },
 {
  "title": "Trending This Week",
  "more": "/browse/trending-week",
  "ranked": false,
  "picker": false,
  "items": [
   {
    "title": "Only Murders in the Building",
    "year": "2021",
    "rating": "8.4",
    "poster": "tvdmO28R440JQVdThrNPrOl5vBm.jpg"
   },
   {
    "title": "Klara and the Sun",
    "year": "2026",
    "rating": "6.2",
    "poster": "xqovj2p6HRsgHxN81qYAYF4StgM.jpg"
   },
   {
    "title": "Godzilla Minus Zero",
    "year": "2026",
    "rating": "7.6",
    "poster": "hSmIJluOJmTWvJs4d7kHRxjc8s8.jpg"
   },
   {
    "title": "LA BOLA NEGRA",
    "year": "2026",
    "rating": "7.8",
    "poster": "jT5SR5qc9KvVg7HUEmjMWEUYMce.jpg"
   },
   {
    "title": "The Lord of the Rings: The Rings of Power",
    "year": "2022",
    "rating": "7.2",
    "poster": "bMXWXKM9ydUmMTNvDnYo9QtCBRt.jpg"
   },
   {
    "title": "VisionQuest",
    "year": "2026",
    "rating": "8.1",
    "poster": "WGyAyBPncfuu8MZhLY9RtfZPM0.jpg"
   },
   {
    "title": "Hope",
    "year": "2026",
    "rating": "7.1",
    "poster": "6VY1ZKgpsc8CfGsQcCGiYEgHdH0.jpg"
   },
   {
    "title": "Tulsa King",
    "year": "2022",
    "rating": "8.3",
    "poster": "y13WOeZ2rz2Ezpws0RJ0I8sQpG4.jpg"
   },
   {
    "title": "Percy Jackson and the Olympians",
    "year": "2023",
    "rating": "7.3",
    "poster": "zofPiEpwCRYaezOncTlQwXebHFU.jpg"
   },
   {
    "title": "Thunderbolts*",
    "year": "2025",
    "rating": "7.3",
    "poster": "hqcexYHbiTBfDIdDWxrxPtVndBX.jpg"
   },
   {
    "title": "South Park",
    "year": "1997",
    "rating": "8.3",
    "poster": "k7n2EVge7G77eMr3brztRGG1fFU.jpg"
   },
   {
    "title": "Verity",
    "year": "2026",
    "rating": "7.0",
    "poster": "rmaNMA1seHqpjtnYKzyynFAr1g8.jpg"
   },
   {
    "title": "The Apothecary Diaries",
    "year": "2023",
    "rating": "8.7",
    "poster": "sJZcy8QsOPuRPiCfoCWVB3r9Ohg.jpg"
   },
   {
    "title": "Yellowjackets",
    "year": "2021",
    "rating": "7.4",
    "poster": "fW8ZDhrle0t6gQ0FSrIMWqVhbMl.jpg"
   },
   {
    "title": "Club Kid",
    "year": "2026",
    "rating": "7.9",
    "poster": "o1qMU0ZB5XDX8IXJFFu3AkhOqjh.jpg"
   },
   {
    "title": "The Gallerist",
    "year": "2026",
    "rating": "6.1",
    "poster": "i6UlG5u8BTsbsSnjFvcoqy68gDH.jpg"
   },
   {
    "title": "Trinity",
    "year": "2026",
    "rating": "6.1",
    "poster": "d5n8wccPZ9UVr4Qx8SpYvXCER4R.jpg"
   },
   {
    "title": "Scrubs",
    "year": "2026",
    "rating": "7.7",
    "poster": "jpDgSz2nkCrAUmis4KxAMv1kFTF.jpg"
   }
  ]
 },
 {
  "title": "In Theaters Now",
  "more": "/browse/in-theatres",
  "ranked": false,
  "picker": false,
  "items": [
   {
    "title": "The Hunger Games: Sunrise on the Reaping",
    "year": "2026",
    "rating": "7.6",
    "poster": "5ffVOGY3x3Sn3jovzvycJeizpks.jpg"
   },
   {
    "title": "Dune: Part Two",
    "year": "2024",
    "rating": "8.1",
    "poster": "6izwz7rsy95ARzTR3poZ8H6c5pp.jpg"
   },
   {
    "title": "Dune",
    "year": "2021",
    "rating": "7.8",
    "poster": "v1tRXZ4JtD2Iv6fjkPvT4GiwslV.jpg"
   },
   {
    "title": "Project Hail Mary",
    "year": "2026",
    "rating": "8.6",
    "poster": "iOb2fjXLbpJgyQXe46n1WtGCnaa.jpg"
   },
   {
    "title": "Ghost Soldier",
    "year": "2026",
    "rating": "8.4",
    "poster": "8Y4oJ5iUs3hgPcDB3SIEmsNYjZk.jpg"
   },
   {
    "title": "Ramayana: Rise of a Legend",
    "year": "2026",
    "rating": "7.4",
    "poster": "vBQ7wks68OhJKlb3RnXSl2yXBXK.jpg"
   },
   {
    "title": "Hexed",
    "year": "2026",
    "rating": "6.5",
    "poster": "yykeYKbDBM9eUMJUucaaDo2mi1p.jpg"
   },
   {
    "title": "Godzilla Minus Zero",
    "year": "2026",
    "rating": "7.6",
    "poster": "hSmIJluOJmTWvJs4d7kHRxjc8s8.jpg"
   },
   {
    "title": "Steps",
    "year": "2026",
    "rating": "7.4",
    "poster": "jtfCcWZ3ZyKdgi0u7JVOxEOSSJP.jpg"
   },
   {
    "title": "Ebenezer",
    "year": "2026",
    "rating": "7.5",
    "poster": "aIa9MXUMp0kfyVjD9AokUfaOsgA.jpg"
   },
   {
    "title": "The Holiday",
    "year": "2006",
    "rating": "7.1",
    "poster": "h1ITOpvJN3Tw4Sy60w2QTfYMvdd.jpg"
   },
   {
    "title": "Focker In-Law",
    "year": "2026",
    "rating": "7.0",
    "poster": "bZhYdECsSuCrmbfYhKAc2bgsNz.jpg"
   },
   {
    "title": "LA BOLA NEGRA",
    "year": "2026",
    "rating": "7.8",
    "poster": "jT5SR5qc9KvVg7HUEmjMWEUYMce.jpg"
   },
   {
    "title": "The Gallerist",
    "year": "2026",
    "rating": "6.2",
    "poster": "i6UlG5u8BTsbsSnjFvcoqy68gDH.jpg"
   },
   {
    "title": "Violent Night 2",
    "year": "2026",
    "rating": "6.8",
    "poster": "7HPvgItDw9NgW3iy4tFRRuGNbuN.jpg"
   },
   {
    "title": "Club Kid",
    "year": "2026",
    "rating": "7.9",
    "poster": "o1qMU0ZB5XDX8IXJFFu3AkhOqjh.jpg"
   },
   {
    "title": "THE FURTHER MIS-ADVENTURES OF CLIFF BOOTH",
    "year": "2026",
    "rating": "7.8",
    "poster": "5jO6rhfethzH7xdWl6KCOxCNCzQ.jpg"
   },
   {
    "title": "The Cat in the Hat",
    "year": "2026",
    "rating": "7.3",
    "poster": "mWN6knIVJ2o7eGwSm7mOgSCwNUc.jpg"
   },
   {
    "title": "The Departed",
    "year": "2006",
    "rating": "8.2",
    "poster": "nT97ifVT2J1yMQmeq20Qblg61T.jpg"
   },
   {
    "title": "Wild Horse Nine",
    "year": "2026",
    "rating": "7.9",
    "poster": "dNJFRtVg3xLQ7dbNIQ55cmmIniD.jpg"
   }
  ]
 },
 {
  "title": "Acclaimed Films",
  "more": "/browse/acclaimed-films",
  "ranked": false,
  "picker": false,
  "items": [
   {
    "title": "Batman: Knightfall Part 1: Knightfall",
    "year": "2026",
    "rating": "9.0",
    "poster": "360qdtu2hLnqMu8SVHMywn420w1.jpg"
   },
   {
    "title": "Avatar Aang: The Last Airbender",
    "year": "2026",
    "rating": "8.9",
    "poster": "3sgnSfNT27Bx5O5ukr7B26mhEQq.jpg"
   },
   {
    "title": "Swapped",
    "year": "2026",
    "rating": "8.8",
    "poster": "tHhxWxge06goXU6ZQH1hj7vK8Hd.jpg"
   },
   {
    "title": "Accidental Partners",
    "year": "2026",
    "rating": "8.8",
    "poster": "j0CIVzeR7hRAPBPGR54qDZoOQpp.jpg"
   },
   {
    "title": "Demon Slayer: Kimetsu no Yaiba Infinity Castle",
    "year": "2025",
    "rating": "8.8",
    "poster": "fWVSwgjpT2D78VUh6X8UBd2rorW.jpg"
   },
   {
    "title": "The Shawshank Redemption",
    "year": "1994",
    "rating": "8.7",
    "poster": "9cqNxx0GxF0bflZmeSMuL5tnGzr.jpg"
   },
   {
    "title": "Facing El Chapo",
    "year": "2026",
    "rating": "8.7",
    "poster": "alpf5v4UqSFawPmG9RX03Or4BDk.jpg"
   },
   {
    "title": "The Godfather",
    "year": "1972",
    "rating": "8.7",
    "poster": "3bhkrj58Vtu7enYsRolD1fZdja1.jpg"
   },
   {
    "title": "Project Hail Mary",
    "year": "2026",
    "rating": "8.6",
    "poster": "iOb2fjXLbpJgyQXe46n1WtGCnaa.jpg"
   },
   {
    "title": "12 Angry Men",
    "year": "1957",
    "rating": "8.6",
    "poster": "zhG3vKWyDRaZYoaww1UVAi29T9h.jpg"
   },
   {
    "title": "The Godfather Part II",
    "year": "1974",
    "rating": "8.6",
    "poster": "8a1lJs7mFyGhGhZZDT1azJUoQiZ.jpg"
   },
   {
    "title": "Schindler's List",
    "year": "1993",
    "rating": "8.6",
    "poster": "sF1U4EUQS8YHUYjNl3pMGNIQyr0.jpg"
   },
   {
    "title": "Chainsaw Man - The Movie: Reze Arc",
    "year": "2025",
    "rating": "8.6",
    "poster": "jRCu8F0nypHTj9O2ofVZ42FcPER.jpg"
   },
   {
    "title": "The Dark Knight",
    "year": "2008",
    "rating": "8.5",
    "poster": "qJ2tW6WMUDux911r6m7haRef0WH.jpg"
   },
   {
    "title": "Young Hearts",
    "year": "2024",
    "rating": "8.5",
    "poster": "iGCtYxfuvXfy0BD5m6p7vKuPOxS.jpg"
   },
   {
    "title": "Spirited Away",
    "year": "2001",
    "rating": "8.5",
    "poster": "jUo8cNmU400WtZiJss45HNXlQ2e.jpg"
   },
   {
    "title": "Michael",
    "year": "2026",
    "rating": "8.5",
    "poster": "dueFqKLvjftnELZaGYwY7xinfaI.jpg"
   },
   {
    "title": "My Dearest Assassin",
    "year": "2026",
    "rating": "8.5",
    "poster": "ul4dQcA68mtSx8J56N5gEcaCCtP.jpg"
   },
   {
    "title": "The Lord of the Rings: The Return of the King",
    "year": "2003",
    "rating": "8.5",
    "poster": "rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg"
   },
   {
    "title": "The Green Mile",
    "year": "1999",
    "rating": "8.5",
    "poster": "8VG8fDNiy50H4FedGwdSVUPoaJe.jpg"
   }
  ]
 },
 {
  "title": "Currently Airing",
  "more": "/browse/airing-now",
  "ranked": false,
  "picker": false,
  "items": [
   {
    "title": "Running Man",
    "year": "2010",
    "rating": "8.1",
    "poster": "2Wmmu1MkqxJ48J7aySET9EKEjXz.jpg"
   },
   {
    "title": "Watch What Happens Live with Andy Cohen",
    "year": "2009",
    "rating": "4.9",
    "poster": "onSD9UXfJwrMXWhq7UY7hGF2S1h.jpg"
   },
   {
    "title": "Doraemon",
    "year": "2005",
    "rating": "8.1",
    "poster": "9ZN1P32SHviL3SV51qLivxycvcx.jpg"
   },
   {
    "title": "Binnelanders",
    "year": "2005",
    "rating": "5.4",
    "poster": "3bzECfllho8PphdYujLUIuhncJD.jpg"
   },
   {
    "title": "The Simpsons",
    "year": "1989",
    "rating": "8.0",
    "poster": "tf0CUEynk6GfmrlHIQKQ5mfFP5P.jpg"
   },
   {
    "title": "Kamen Rider",
    "year": "1971",
    "rating": "6.4",
    "poster": "lv3OlrXyTNg4Dz0JrtopOmMziNs.jpg"
   },
   {
    "title": "Late Night with Seth Meyers",
    "year": "2014",
    "rating": "5.1",
    "poster": "hZYQjSo7mHZ06w52mzfN8izFTwZ.jpg"
   },
   {
    "title": "Coronation Street",
    "year": "1960",
    "rating": "5.3",
    "poster": "5x1HXqYqPyYw7oc7Isu1lvVmwRP.jpg"
   },
   {
    "title": "Raw",
    "year": "1993",
    "rating": "6.7",
    "poster": "fstEe6RsyNyPUnMwNcL20iNl0nE.jpg"
   },
   {
    "title": "EastEnders",
    "year": "1985",
    "rating": "4.4",
    "poster": "ETFWCToRFx45vNAsNexh31ufSE.jpg"
   },
   {
    "title": "Chronicles of the Sun",
    "year": "2018",
    "rating": "6.5",
    "poster": "t6jVlbPMtZOJoAOfeoR4yQmnjXM.jpg"
   },
   {
    "title": "Tomorrow Is Ours",
    "year": "2017",
    "rating": "6.2",
    "poster": "n6LIjlzlTFbowOik0EghVJUTysA.jpg"
   },
   {
    "title": "Ici tout commence",
    "year": "2020",
    "rating": "6.8",
    "poster": "umIMGX0BucQ0AFFd3NYrOaV1lMY.jpg"
   },
   {
    "title": "Jeopardy!",
    "year": "1984",
    "rating": "6.9",
    "poster": "11rWvQOEZBouD7wet0sWHwu7NDs.jpg"
   },
   {
    "title": "Tulsa King",
    "year": "2022",
    "rating": "8.3",
    "poster": "y13WOeZ2rz2Ezpws0RJ0I8sQpG4.jpg"
   },
   {
    "title": "The View",
    "year": "1997",
    "rating": "4.3",
    "poster": "pEUNIxCMh2jFjUj7u09f4O5CcR4.jpg"
   },
   {
    "title": "Match of the Day",
    "year": "1964",
    "rating": "7.7",
    "poster": "tVFCu0jE9m5QHmHM4rzEFGs1kUI.jpg"
   },
   {
    "title": "Detective Conan",
    "year": "1996",
    "rating": "8.0",
    "poster": "iHfA63x7rFaWbP2C832uCe2r0zy.jpg"
   },
   {
    "title": "Saturday Night Live",
    "year": "1975",
    "rating": "6.9",
    "poster": "s1cZBqbMwAF3w8S3Yo0j5nr2Yuo.jpg"
   },
   {
    "title": "Scene of the Crime",
    "year": "1970",
    "rating": "6.2",
    "poster": "yh43TKi9himQWhzrlWBxV8WjsFn.jpg"
   }
  ]
 },
 {
  "title": "Critically Acclaimed Series",
  "more": "/browse/acclaimed-series",
  "ranked": false,
  "picker": false,
  "items": [
   {
    "title": "Dragon Ball Super: Beerus",
    "year": "2026",
    "rating": "9.6",
    "poster": "AojgldgsOlzZV8ahyOzaiAjJWvV.jpg"
   },
   {
    "title": "Teach You a Lesson",
    "year": "2026",
    "rating": "9.3",
    "poster": "fMECSPrTmRClSViMsXFYmiYIcWP.jpg"
   },
   {
    "title": "Dutton Ranch",
    "year": "2026",
    "rating": "9.1",
    "poster": "xsiecCxd8lkcAluw0wWwbW5CwSv.jpg"
   },
   {
    "title": "Breaking Bad",
    "year": "2008",
    "rating": "9.0",
    "poster": "anFx9aTOOYqgS3v7x3R84Kz67ly.jpg"
   },
   {
    "title": "Perfect Crown",
    "year": "2026",
    "rating": "8.9",
    "poster": "ocXkHSslrSWMz2ZJGl5MjF6dQr3.jpg"
   },
   {
    "title": "Among Us",
    "year": "2026",
    "rating": "8.9",
    "poster": "ourBbG4B1dAjfFUCzuUYEZpR101.jpg"
   },
   {
    "title": "The Chosen",
    "year": "2019",
    "rating": "8.9",
    "poster": "nr0r7YTn1l84KLG1iCSO5ofHTvO.jpg"
   },
   {
    "title": "The Good Bad Mother",
    "year": "2023",
    "rating": "8.9",
    "poster": "m3xAWhl5Au7EYm6d2EQ26lPjuQF.jpg"
   },
   {
    "title": "Frieren: Beyond Journey's End",
    "year": "2023",
    "rating": "8.8",
    "poster": "dqZENchTd7lp5zht7BdlqM7RBhD.jpg"
   },
   {
    "title": "Off Campus",
    "year": "2026",
    "rating": "8.8",
    "poster": "tcPc5ZMBO4y2BtCJMe3o2nwZb2B.jpg"
   },
   {
    "title": "The Remarried Empress",
    "year": "2026",
    "rating": "8.8",
    "poster": "3x6c9ybt0762idyzIifUZeTD5MZ.jpg"
   },
   {
    "title": "When Life Gives You Tangerines",
    "year": "2025",
    "rating": "8.8",
    "poster": "1VC3sEFxYXYDqQUCAnvWfUsYg1s.jpg"
   },
   {
    "title": "Avatar: Seven Havens",
    "year": "2026",
    "rating": "8.8",
    "poster": "u62d0BPqsdv2TUDifcMmoePbHPL.jpg"
   },
   {
    "title": "No One Will Miss Us",
    "year": "2024",
    "rating": "8.8",
    "poster": "jMWihiG2mY8RLJNEe1fehtQn3o6.jpg"
   },
   {
    "title": "Avatar: The Last Airbender",
    "year": "2005",
    "rating": "8.8",
    "poster": "yaGt4GIutpbXHsv48tWceWg6s56.jpg"
   },
   {
    "title": "Wizards Beyond Waverly Place",
    "year": "2024",
    "rating": "8.8",
    "poster": "5hrBpjFzIqmN9k7QxEC610gwZGw.jpg"
   },
   {
    "title": "The Polygamist",
    "year": "2026",
    "rating": "8.8",
    "poster": "vamznpYBCI9n7VhrI3mxuzff7XP.jpg"
   },
   {
    "title": "Takopi's Original Sin",
    "year": "2025",
    "rating": "8.8",
    "poster": "xPXDVhVKt0XM34ihoUVMHtLYTw8.jpg"
   }
  ]
 },
 {
  "title": "IMDb Most popular movies",
  "more": null,
  "ranked": false,
  "picker": false,
  "items": [
   {
    "title": "Bad Day",
    "year": "2026",
    "rating": "6.1",
    "poster": "73tLeWhmuXxpLvAIkhvy94h5HQ.jpg"
   },
   {
    "title": "Avengers: Doomsday",
    "year": "2026",
    "rating": "7.3",
    "poster": "hMotqODyfCeyKCgZSrjAskZ10zt.jpg"
   },
   {
    "title": "The Man with the Bag",
    "year": "2026",
    "rating": "6.6",
    "poster": "s5nq2q5tB9N0nUYsZE9LR1BuQw6.jpg"
   },
   {
    "title": "You Can See Everything",
    "year": "2026",
    "rating": "8.3",
    "poster": "mVh3qkw2NUFxWWyF0G1hg2Wh0K5.jpg"
   },
   {
    "title": "Dune: Part Three",
    "year": "2026",
    "rating": "5.9",
    "poster": "glt0v4I89rMWstDNCaFXc5SNyO1.jpg"
   },
   {
    "title": "Proxies",
    "year": "2026",
    "rating": "8.0",
    "poster": "3WZXLIvgxsz2S9DcGEgsg4mYa5l.jpg"
   },
   {
    "title": "The Hunger Games: Sunrise on the Reaping",
    "year": "2026",
    "rating": "7.6",
    "poster": "5ffVOGY3x3Sn3jovzvycJeizpks.jpg"
   },
   {
    "title": "In a Holidaze",
    "year": "2026",
    "rating": "6.2",
    "poster": "xJDXz51NMvxZMnLuw8Li6Z1Obhz.jpg"
   },
   {
    "title": "The Odyssey",
    "year": "2026",
    "rating": "8.0",
    "poster": "5rhTDKUhPYvpdQIijFIs5VoWsON.jpg"
   },
   {
    "title": "Clayface",
    "year": "2026",
    "rating": "7.7",
    "poster": "9l1NuFjel2j89hiuiJbsxfblqjy.jpg"
   },
   {
    "title": "Wildwood",
    "year": "2026",
    "rating": "8.3",
    "poster": "snFM00mpNAfUzUtkdEW0uDEvXA0.jpg"
   },
   {
    "title": "Home Alone",
    "year": "1990",
    "rating": "7.5",
    "poster": "onTSipZ8R3bliBdKfPtsDuHTdlL.jpg"
   },
   {
    "title": "Dune",
    "year": "2021",
    "rating": "7.8",
    "poster": "v1tRXZ4JtD2Iv6fjkPvT4GiwslV.jpg"
   },
   {
    "title": "How to Rob a Bank",
    "year": "2026",
    "rating": "6.7",
    "poster": "ifYDZkr2qkHFz87TNVvlxajOxl5.jpg"
   },
   {
    "title": "Love Actually",
    "year": "2003",
    "rating": "7.1",
    "poster": "7QPeVsr9rcFU9Gl90yg0gTOTpVv.jpg"
   },
   {
    "title": "Spider-Man: Brand New Day",
    "year": "2026",
    "rating": "8.4",
    "poster": "bjiS5ipwxb9JFy3XRRN4OAilSeX.jpg"
   },
   {
    "title": "Practical Magic 2",
    "year": "2026",
    "rating": "7.1",
    "poster": "ogwQOLbCfncjvBhFb5l0OmQH8KC.jpg"
   },
   {
    "title": "Dune: Part Two",
    "year": "2024",
    "rating": "8.1",
    "poster": "6izwz7rsy95ARzTR3poZ8H6c5pp.jpg"
   },
   {
    "title": "Werwulf",
    "year": "2026",
    "rating": null,
    "poster": "imnkSt4PSQpxIuyiRpJCiLk3SZz.jpg"
   },
   {
    "title": "The Dog Stars",
    "year": "2026",
    "rating": "7.1",
    "poster": "5O616X9vmRzQdB68PHzBewPittd.jpg"
   }
  ]
 },
 {
  "title": "Rotten Tomatoes Certified Fresh movies",
  "more": null,
  "ranked": false,
  "picker": false,
  "items": [
   {
    "title": "Ray Gunn",
    "year": "2026",
    "rating": "8.5",
    "poster": "rpP29aOKpHy1FhX8OZQdUICEs2j.jpg"
   },
   {
    "title": "I Play Rocky",
    "year": "2026",
    "rating": "8.3",
    "poster": "xE5tY3lppZUyG7WKKThsuYHuAHr.jpg"
   },
   {
    "title": "Paper Tiger",
    "year": "2026",
    "rating": "7.0",
    "poster": "p6oLmq5KmuWY6uRXBQBL2q30jia.jpg"
   },
   {
    "title": "The Only Living Pickpocket in New York",
    "year": "2026",
    "rating": "7.5",
    "poster": "pNdB9va2AEPQe9UfhKAdIt8nus9.jpg"
   },
   {
    "title": "Mouse",
    "year": "2026",
    "rating": "8.3",
    "poster": "iKBFfOCdeu21lxxLxWaSAXxkmJ5.jpg"
   },
   {
    "title": "Victorian Psycho",
    "year": "2026",
    "rating": "6.5",
    "poster": "9LHVZevgdsdbjJdkFr6bk9EwX7q.jpg"
   },
   {
    "title": "In Waves",
    "year": "2026",
    "rating": "7.3",
    "poster": "MdVv2ZgNk6f9g6oU4o2wpZvROV.jpg"
   },
   {
    "title": "Clayface",
    "year": "2026",
    "rating": "7.7",
    "poster": "9l1NuFjel2j89hiuiJbsxfblqjy.jpg"
   },
   {
    "title": "Wildwood",
    "year": "2026",
    "rating": "8.3",
    "poster": "snFM00mpNAfUzUtkdEW0uDEvXA0.jpg"
   },
   {
    "title": "Case 137",
    "year": "2025",
    "rating": "6.9",
    "poster": "4QL4LcsYX8mdNktst0CnyHQDRLg.jpg"
   },
   {
    "title": "LA BOLA NEGRA",
    "year": "2026",
    "rating": "7.8",
    "poster": "jT5SR5qc9KvVg7HUEmjMWEUYMce.jpg"
   },
   {
    "title": "Whalefall",
    "year": "2026",
    "rating": "7.2",
    "poster": "vjTYUTgh9nO88i6HZ4YPRhiFL05.jpg"
   },
   {
    "title": "You Can See Everything",
    "year": "2026",
    "rating": "8.3",
    "poster": "mVh3qkw2NUFxWWyF0G1hg2Wh0K5.jpg"
   },
   {
    "title": "Wicker",
    "year": "2026",
    "rating": "7.5",
    "poster": "6FcBZOKvyrLCKGCyBG0ySCR4okt.jpg"
   },
   {
    "title": "Fjord",
    "year": "2026",
    "rating": "7.3",
    "poster": "rhKlzjAJCEKUjxEk1qwr4bgbXlG.jpg"
   },
   {
    "title": "The Samurai and the Prisoner",
    "year": "2026",
    "rating": "7.5",
    "poster": "1GWVlPM1v6k84LsmDkfDzLlGf0O.jpg"
   },
   {
    "title": "California Schemin'",
    "year": "2026",
    "rating": "5.9",
    "poster": "2tYRbCPZVQD1AjZ6YGMRx71lbDU.jpg"
   },
   {
    "title": "The Last Temptation of Becky",
    "year": "2026",
    "rating": "6.7",
    "poster": "nzSx9jiInWGWumMV1n1qyRqrpbq.jpg"
   },
   {
    "title": "You Had to Be There: How the Toronto Godspell Ignited the Comedy Revolution...",
    "year": "2026",
    "rating": null,
    "poster": "ww7BKE0TdKYLz0h6Ms8vLpptaiE.jpg"
   },
   {
    "title": "The Odyssey",
    "year": "2026",
    "rating": "8.0",
    "poster": "5rhTDKUhPYvpdQIijFIs5VoWsON.jpg"
   }
  ]
 },
 {
  "title": "IMDb MOVIEmeter",
  "more": null,
  "ranked": false,
  "picker": false,
  "items": [
   {
    "title": "Bad Day",
    "year": "2026",
    "rating": "6.1",
    "poster": "73tLeWhmuXxpLvAIkhvy94h5HQ.jpg"
   },
   {
    "title": "Avengers: Doomsday",
    "year": "2026",
    "rating": "7.3",
    "poster": "hMotqODyfCeyKCgZSrjAskZ10zt.jpg"
   },
   {
    "title": "Pride and Prejudice",
    "year": "2026",
    "rating": "5.8",
    "poster": "hWBRvMSkuSlcTwmL06EfOYcI6d8.jpg"
   },
   {
    "title": "The Man with the Bag",
    "year": "2026",
    "rating": "6.6",
    "poster": "s5nq2q5tB9N0nUYsZE9LR1BuQw6.jpg"
   },
   {
    "title": "The Murder of JonBenét Ramsey",
    "year": "2026",
    "rating": "7.2",
    "poster": "3kfAjdFEwozdlU341uDnyTpqmVh.jpg"
   },
   {
    "title": "You Can See Everything",
    "year": "2026",
    "rating": "8.3",
    "poster": "mVh3qkw2NUFxWWyF0G1hg2Wh0K5.jpg"
   },
   {
    "title": "Dexter: Resurrection",
    "year": "2025",
    "rating": "8.5",
    "poster": "o2Oyi3boT100bY5kCP4MBiTeetO.jpg"
   },
   {
    "title": "Dune: Part Three",
    "year": "2026",
    "rating": "5.9",
    "poster": "glt0v4I89rMWstDNCaFXc5SNyO1.jpg"
   },
   {
    "title": "Proxies",
    "year": "2026",
    "rating": "8.0",
    "poster": "3WZXLIvgxsz2S9DcGEgsg4mYa5l.jpg"
   },
   {
    "title": "The Hunger Games: Sunrise on the Reaping",
    "year": "2026",
    "rating": "7.6",
    "poster": "5ffVOGY3x3Sn3jovzvycJeizpks.jpg"
   },
   {
    "title": "In a Holidaze",
    "year": "2026",
    "rating": "6.2",
    "poster": "xJDXz51NMvxZMnLuw8Li6Z1Obhz.jpg"
   },
   {
    "title": "Nocturne",
    "year": "2026",
    "rating": "7.6",
    "poster": "nyvXVcPnHEwVmqCdzjjCsu1jqhm.jpg"
   },
   {
    "title": "The Hunting Wives",
    "year": "2025",
    "rating": "6.9",
    "poster": "iKL02GmejLCGBJr7XHU82vvqA1C.jpg"
   },
   {
    "title": "Trinity",
    "year": "2026",
    "rating": "6.1",
    "poster": "d5n8wccPZ9UVr4Qx8SpYvXCER4R.jpg"
   },
   {
    "title": "FROM",
    "year": "2022",
    "rating": "8.5",
    "poster": "pRtJagIxpfODzzb0T0NAvZSzErC.jpg"
   },
   {
    "title": "The Body",
    "year": "2026",
    "rating": "8.0",
    "poster": "zleCYDRbW5mKwgZwVK4SNIrKXWx.jpg"
   },
   {
    "title": "The Odyssey",
    "year": "2026",
    "rating": "8.0",
    "poster": "5rhTDKUhPYvpdQIijFIs5VoWsON.jpg"
   },
   {
    "title": "Only Murders in the Building",
    "year": "2021",
    "rating": "8.4",
    "poster": "tvdmO28R440JQVdThrNPrOl5vBm.jpg"
   },
   {
    "title": "Clayface",
    "year": "2026",
    "rating": "7.7",
    "poster": "9l1NuFjel2j89hiuiJbsxfblqjy.jpg"
   },
   {
    "title": "Percy Jackson and the Olympians",
    "year": "2023",
    "rating": "7.3",
    "poster": "zofPiEpwCRYaezOncTlQwXebHFU.jpg"
   }
  ]
 },
 {
  "title": "IMDb Hidden gems",
  "more": null,
  "ranked": false,
  "picker": false,
  "items": [
   {
    "title": "You Can See Everything",
    "year": "2026",
    "rating": "8.3",
    "poster": "mVh3qkw2NUFxWWyF0G1hg2Wh0K5.jpg"
   },
   {
    "title": "Wildwood",
    "year": "2026",
    "rating": "8.3",
    "poster": "snFM00mpNAfUzUtkdEW0uDEvXA0.jpg"
   },
   {
    "title": "Black Clover",
    "year": "2017",
    "rating": "8.5",
    "poster": "uZUtoVChBGhNj9OfrM2LYpwBm8E.jpg"
   },
   {
    "title": "The Gilded Age",
    "year": "2022",
    "rating": "7.7",
    "poster": "tdsuFe0JVLqjxfptElRA9YFJcUE.jpg"
   },
   {
    "title": "Strike",
    "year": "2017",
    "rating": "7.3",
    "poster": "9IF5DMeUcEaPXclFAfyMGP8CRg5.jpg"
   },
   {
    "title": "I Play Rocky",
    "year": "2026",
    "rating": "8.3",
    "poster": "xE5tY3lppZUyG7WKKThsuYHuAHr.jpg"
   },
   {
    "title": "Wild Horse Nine",
    "year": "2026",
    "rating": "7.9",
    "poster": "dNJFRtVg3xLQ7dbNIQ55cmmIniD.jpg"
   },
   {
    "title": "East of Eden",
    "year": "2026",
    "rating": "7.7",
    "poster": "axdUor6gLMTrrB1UF4Qfy0TTSyX.jpg"
   },
   {
    "title": "Digger",
    "year": "2026",
    "rating": "7.5",
    "poster": "1ATXKrIPJyKNwnJ6lcG088Sa6zi.jpg"
   },
   {
    "title": "LA BOLA NEGRA",
    "year": "2026",
    "rating": "7.8",
    "poster": "jT5SR5qc9KvVg7HUEmjMWEUYMce.jpg"
   },
   {
    "title": "VisionQuest",
    "year": "2026",
    "rating": "8.1",
    "poster": "9GYdl2JK4a8y3WfL3CA4sBPQuTq.jpg"
   },
   {
    "title": "Rivals",
    "year": "2024",
    "rating": "7.4",
    "poster": "3p9t1KDo5iXAn1zsSPn8sdtakWs.jpg"
   },
   {
    "title": "The Chosen",
    "year": "2019",
    "rating": "8.9",
    "poster": "nr0r7YTn1l84KLG1iCSO5ofHTvO.jpg"
   },
   {
    "title": "Maatrubhumi:  May War Rest in Peace",
    "year": "2026",
    "rating": null,
    "poster": "tC1SLTB8IOvVDqAArFpU1uy8QBl.jpg"
   },
   {
    "title": "Ghosts",
    "year": "2021",
    "rating": "8.1",
    "poster": "8yBQYa6AdvMY5H9CiAv0HkvF3UE.jpg"
   },
   {
    "title": "The Devil's Hour",
    "year": "2022",
    "rating": "7.2",
    "poster": "na9wvf1AM1RUI6UuMYb6QmhKeg2.jpg"
   },
   {
    "title": "Ramayana: Rise of a Legend",
    "year": "2026",
    "rating": "7.4",
    "poster": "vBQ7wks68OhJKlb3RnXSl2yXBXK.jpg"
   },
   {
    "title": "Will Trent",
    "year": "2023",
    "rating": "7.3",
    "poster": "qG5O46gUxxYGImld03tl2zLhvrg.jpg"
   },
   {
    "title": "Abbott Elementary",
    "year": "2021",
    "rating": "7.5",
    "poster": "zk2aNVIHoapdWKOcaYp7PhX9SxD.jpg"
   },
   {
    "title": "Carrie",
    "year": "2026",
    "rating": "8.2",
    "poster": "6mUMquPQBFJGqTACS3Azkwwrx8d.jpg"
   }
  ]
 },
 {
  "title": "IMDb Popular on streaming",
  "more": null,
  "ranked": false,
  "picker": true,
  "items": [
   {
    "title": "Bad Day",
    "year": "2026",
    "rating": "6.1",
    "poster": "73tLeWhmuXxpLvAIkhvy94h5HQ.jpg"
   },
   {
    "title": "Pride and Prejudice",
    "year": "2026",
    "rating": "5.8",
    "poster": "hWBRvMSkuSlcTwmL06EfOYcI6d8.jpg"
   },
   {
    "title": "The Murder of JonBenét Ramsey",
    "year": "2026",
    "rating": "7.2",
    "poster": "3kfAjdFEwozdlU341uDnyTpqmVh.jpg"
   },
   {
    "title": "Proxies",
    "year": "2026",
    "rating": "8.0",
    "poster": "3WZXLIvgxsz2S9DcGEgsg4mYa5l.jpg"
   },
   {
    "title": "In a Holidaze",
    "year": "2026",
    "rating": "6.2",
    "poster": "xJDXz51NMvxZMnLuw8Li6Z1Obhz.jpg"
   },
   {
    "title": "The Hunting Wives",
    "year": "2025",
    "rating": "6.9",
    "poster": "iKL02GmejLCGBJr7XHU82vvqA1C.jpg"
   },
   {
    "title": "Trinity",
    "year": "2026",
    "rating": "6.1",
    "poster": "d5n8wccPZ9UVr4Qx8SpYvXCER4R.jpg"
   },
   {
    "title": "FROM",
    "year": "2022",
    "rating": "8.5",
    "poster": "pRtJagIxpfODzzb0T0NAvZSzErC.jpg"
   },
   {
    "title": "The Body",
    "year": "2026",
    "rating": "8.0",
    "poster": "zleCYDRbW5mKwgZwVK4SNIrKXWx.jpg"
   },
   {
    "title": "Percy Jackson and the Olympians",
    "year": "2023",
    "rating": "7.3",
    "poster": "zofPiEpwCRYaezOncTlQwXebHFU.jpg"
   },
   {
    "title": "Black Clover",
    "year": "2017",
    "rating": "8.5",
    "poster": "uZUtoVChBGhNj9OfrM2LYpwBm8E.jpg"
   },
   {
    "title": "National Lampoon's Christmas Vacation",
    "year": "1989",
    "rating": "7.2",
    "poster": "oat42hUw8XzKYUmfy0YLAxYd484.jpg"
   },
   {
    "title": "Guarding Stars",
    "year": "2026",
    "rating": "6.7",
    "poster": "jqgeN5KDzk3HPUrQotXcKQHGq2M.jpg"
   },
   {
    "title": "The Holiday",
    "year": "2006",
    "rating": "7.1",
    "poster": "h1ITOpvJN3Tw4Sy60w2QTfYMvdd.jpg"
   },
   {
    "title": "The Mosquito Bowl",
    "year": "2026",
    "rating": "7.3",
    "poster": "wf5oOf7Em9bBoXniXiXvnGtZ6qs.jpg"
   },
   {
    "title": "The Mentalist",
    "year": "2008",
    "rating": "8.4",
    "poster": "k0kMdO52LpC5JWgd0uWEH7gqcCe.jpg"
   },
   {
    "title": "East of Eden",
    "year": "2026",
    "rating": "7.7",
    "poster": "axdUor6gLMTrrB1UF4Qfy0TTSyX.jpg"
   },
   {
    "title": "How the Grinch Stole Christmas",
    "year": "2000",
    "rating": "6.8",
    "poster": "8Cb5eOuidzi2l3oBA093WazikHR.jpg"
   },
   {
    "title": "Permafrost",
    "year": "2026",
    "rating": "6.7",
    "poster": "7ZDnX56F1UcXxNJCwbM9o45zkaa.jpg"
   },
   {
    "title": "Black Doves",
    "year": "2024",
    "rating": "7.1",
    "poster": "srlsyEfIBz2MNWBndVc3opOaNGS.jpg"
   }
  ]
 },
 {
  "title": "Rotten Tomatoes Verified Hot movies",
  "more": null,
  "ranked": false,
  "picker": false,
  "items": [
   {
    "title": "I Play Rocky",
    "year": "2026",
    "rating": "8.3",
    "poster": "xE5tY3lppZUyG7WKKThsuYHuAHr.jpg"
   },
   {
    "title": "Hershey",
    "year": "2026",
    "rating": "9.1",
    "poster": "ojd8Gu2bPsOzdMz6Ip5AYDu4Vki.jpg"
   },
   {
    "title": "Clayface",
    "year": "2026",
    "rating": "7.7",
    "poster": "9l1NuFjel2j89hiuiJbsxfblqjy.jpg"
   },
   {
    "title": "Wildwood",
    "year": "2026",
    "rating": "8.3",
    "poster": "snFM00mpNAfUzUtkdEW0uDEvXA0.jpg"
   },
   {
    "title": "Drummer Boy",
    "year": "2026",
    "rating": "8.2",
    "poster": "bhjdgMm2fFrysSzVqv5RwRwIbVf.jpg"
   },
   {
    "title": "LA BOLA NEGRA",
    "year": "2026",
    "rating": "7.8",
    "poster": "jT5SR5qc9KvVg7HUEmjMWEUYMce.jpg"
   },
   {
    "title": "You Can See Everything",
    "year": "2026",
    "rating": "8.3",
    "poster": "mVh3qkw2NUFxWWyF0G1hg2Wh0K5.jpg"
   },
   {
    "title": "Wicker",
    "year": "2026",
    "rating": "7.5",
    "poster": "6FcBZOKvyrLCKGCyBG0ySCR4okt.jpg"
   },
   {
    "title": "The Odyssey",
    "year": "2026",
    "rating": "8.0",
    "poster": "5rhTDKUhPYvpdQIijFIs5VoWsON.jpg"
   },
   {
    "title": "Heart of the Beast",
    "year": "2026",
    "rating": "7.9",
    "poster": "6sYemVUn79UPKz1ZsSG6kPU4RVy.jpg"
   },
   {
    "title": "Resident Evil",
    "year": "2026",
    "rating": "7.5",
    "poster": "gAgWJhUSQWCgtKR8170nMkYlBda.jpg"
   },
   {
    "title": "Your Mother Your Mother Your Mother",
    "year": "2026",
    "rating": "6.6",
    "poster": "58g3PjU11nBszOWc836lC8t2Mzi.jpg"
   },
   {
    "title": "Daniel and the Fiery Furnace",
    "year": "2026",
    "rating": "6.7",
    "poster": "leE7dixdbzHXUBJdQgW1fFHz0ru.jpg"
   },
   {
    "title": "Forgotten Island",
    "year": "2026",
    "rating": "8.0",
    "poster": "myd1K3gefdNAWFsGNRDdMeiK9Qg.jpg"
   },
   {
    "title": "Practical Magic 2",
    "year": "2026",
    "rating": "7.1",
    "poster": "ogwQOLbCfncjvBhFb5l0OmQH8KC.jpg"
   },
   {
    "title": "Runner",
    "year": "2026",
    "rating": "8.1",
    "poster": "vJk2TW1QZAmBiD7oj9ZF9EPTYY1.jpg"
   },
   {
    "title": "Spider-Man: Brand New Day",
    "year": "2026",
    "rating": "8.4",
    "poster": "bjiS5ipwxb9JFy3XRRN4OAilSeX.jpg"
   },
   {
    "title": "Colony",
    "year": "2026",
    "rating": "8.2",
    "poster": "enz3WLx5QU1FUyhXZld04QWIc6N.jpg"
   },
   {
    "title": "Coyote vs. Acme",
    "year": "2026",
    "rating": "8.1",
    "poster": "kYDCl2y0VPvhT5eYWbMRInPoB03.jpg"
   },
   {
    "title": "PAW Patrol: The Dino Movie",
    "year": "2026",
    "rating": "8.1",
    "poster": "cxXSF4aY5N2cOGwaga5OnpPFHzk.jpg"
   }
  ]
 },
 {
  "title": "Rotten Tomatoes Best movies of 2026",
  "more": null,
  "ranked": false,
  "picker": false,
  "items": [
   {
    "title": "Making Marie Antoinette",
    "year": "2026",
    "rating": "7.9",
    "poster": "1vt7dhpq5dYA5H5VDEf7IITMbSg.jpg"
   },
   {
    "title": "A Poet",
    "year": "2025",
    "rating": "8.7",
    "poster": "o0MRVa3XMUUIxiSCZYaJ1jGXdk.jpg"
   },
   {
    "title": "All That's Left of You",
    "year": "2025",
    "rating": "8.0",
    "poster": "iTGzHTKpb828Gbd7mcQqCjEYd5b.jpg"
   },
   {
    "title": "American Doctor",
    "year": "2026",
    "rating": "8.5",
    "poster": "utB53TTi7IiVTMADKchYpu3Kn3m.jpg"
   },
   {
    "title": "Black Zombie",
    "year": "2026",
    "rating": "5.0",
    "poster": "pDYkgAg0yl3TD9Zl2OiSMP0VPvw.jpg"
   },
   {
    "title": "Everybody to Kenmure Street",
    "year": "2026",
    "rating": "8.4",
    "poster": "m3ZR0dcDwpO7JdAs6sc12ks3Th9.jpg"
   },
   {
    "title": "Mārama",
    "year": "2026",
    "rating": "6.3",
    "poster": "tD9yi1i2t6cgXDrqaBRzjUy7bEX.jpg"
   },
   {
    "title": "Mr. Nobody Against Putin",
    "year": "2025",
    "rating": "7.3",
    "poster": "ss4NEGmPxgm4D73iMFeyjbE1m9b.jpg"
   },
   {
    "title": "NAZA",
    "year": "2026",
    "rating": "8.1",
    "poster": "AguwqW48n0hHonbZxm9HVJVB9Xy.jpg"
   },
   {
    "title": "Once Upon a Time in Harlem",
    "year": "2026",
    "rating": "7.0",
    "poster": "s0RPxj5uZ13TjTPfJaSebgxtbmF.jpg"
   },
   {
    "title": "She's the He!",
    "year": "2026",
    "rating": "7.6",
    "poster": "4pfjoDOoRfJHsK6AwfqUQ6gdauo.jpg"
   },
   {
    "title": "Tender Loving Care",
    "year": "2026",
    "rating": "6.0",
    "poster": "ritUkpIiQU1IofeQdG4RFMrSu9J.jpg"
   },
   {
    "title": "Wasteman",
    "year": "2026",
    "rating": "7.4",
    "poster": "lKK9ImwpoTCwDZKgYpjIIJCnlf0.jpg"
   },
   {
    "title": "Mouse",
    "year": "2026",
    "rating": "8.3",
    "poster": "iKBFfOCdeu21lxxLxWaSAXxkmJ5.jpg"
   },
   {
    "title": "Pillion",
    "year": "2025",
    "rating": "6.5",
    "poster": "7Pd6ChSQjSXy4snJiorSdzg2cG3.jpg"
   },
   {
    "title": "Shaun the Sheep: The Beast of Mossy Bottom",
    "year": "2026",
    "rating": "7.2",
    "poster": "gayX49siwXf8eNs16rtk1fI91Ey.jpg"
   },
   {
    "title": "The President's Cake",
    "year": "2026",
    "rating": "7.4",
    "poster": "uSrozVUxIUaer6FIUHHFtOdbqj8.jpg"
   },
   {
    "title": "Boorman and the Devil",
    "year": "2026",
    "rating": "8.0",
    "poster": "4HJzmhP8iMzkIQ7cjr2zfIcReiK.jpg"
   },
   {
    "title": "Club Kid",
    "year": "2026",
    "rating": "7.9",
    "poster": "o1qMU0ZB5XDX8IXJFFu3AkhOqjh.jpg"
   },
   {
    "title": "Ghost Elephants",
    "year": "2026",
    "rating": "7.7",
    "poster": "h2zN5Oo89DjwY9Q4F8zto5MlnNb.jpg"
   }
  ]
 },
 {
  "title": "Rotten Tomatoes Best TV of 2026",
  "more": null,
  "ranked": false,
  "picker": false,
  "items": [
   {
    "title": "Cupertino",
    "year": "2026",
    "rating": "5.7",
    "poster": "70AhJpOqU2oKyQF2paJA764CSje.jpg"
   },
   {
    "title": "Adults",
    "year": "2025",
    "rating": "6.5",
    "poster": "h8GrwttOjjQEoQJ72W9ugkyIVaB.jpg"
   },
   {
    "title": "Mel Brooks: The 99 Year Old Man!",
    "year": "2026",
    "rating": "7.8",
    "poster": "htSwFYOyepCbLUUuyCtvC0uCQ3b.jpg"
   },
   {
    "title": "Small Prophets",
    "year": "2026",
    "rating": "7.9",
    "poster": "39pC4gr8GTD7dDcuoGLbbyZSyTk.jpg"
   },
   {
    "title": "Colin from Accounts",
    "year": "2022",
    "rating": "7.5",
    "poster": "zYPRXAImgarNSKrwd4kXobjXQNQ.jpg"
   },
   {
    "title": "Avatar: Seven Havens",
    "year": "2026",
    "rating": "8.8",
    "poster": "u62d0BPqsdv2TUDifcMmoePbHPL.jpg"
   },
   {
    "title": "President Curtis",
    "year": "2026",
    "rating": "6.9",
    "poster": "lc9riW73Oee2pBxi1UrDPgyQjEr.jpg"
   },
   {
    "title": "The Pitt",
    "year": "2025",
    "rating": "8.7",
    "poster": "kvFSpESyBZMjaeOJDx7RS3P1jey.jpg"
   },
   {
    "title": "Furious",
    "year": "2026",
    "rating": "7.5",
    "poster": "xnxxrEKtBaIcI1ewq50pLkOMU6u.jpg"
   },
   {
    "title": "Widow's Bay",
    "year": "2026",
    "rating": "8.0",
    "poster": "5lcxWLVAEICkFpuAiV1aMy7ZZj3.jpg"
   },
   {
    "title": "The Other Bennet Sister",
    "year": "2026",
    "rating": "8.3",
    "poster": "esU4D2XSA7hNHC8G2bmMkvX5g5H.jpg"
   },
   {
    "title": "Slow Horses",
    "year": "2022",
    "rating": "8.1",
    "poster": "AdYr4DjOgXvDUMwu6vEhZy1Rnxk.jpg"
   },
   {
    "title": "The Fall and Rise of Reggie Dinkins",
    "year": "2026",
    "rating": "5.1",
    "poster": "tqWQdIdzDj9gBgVg5Sd50mpcx65.jpg"
   },
   {
    "title": "Hacks",
    "year": "2021",
    "rating": "7.5",
    "poster": "ca5XiEFgyGsI38QT3wEKa1QVGX.jpg"
   },
   {
    "title": "Sugar",
    "year": "2024",
    "rating": "7.1",
    "poster": "tLmwLYiI7EpPbhgmdeivNGY0xw7.jpg"
   },
   {
    "title": "The Comeback",
    "year": "2005",
    "rating": "7.2",
    "poster": "nFZF0ljINGUEa0wAW5d22Iqxjii.jpg"
   },
   {
    "title": "Legends",
    "year": "2014",
    "rating": "6.4",
    "poster": "gXZbSYN3i2DjHKJORZiBf8P9LDF.jpg"
   },
   {
    "title": "The Diplomat",
    "year": "2023",
    "rating": "7.7",
    "poster": "cUy0ZYme43lop08nOtbQLWL0dX.jpg"
   },
   {
    "title": "The Bear",
    "year": "2022",
    "rating": "8.1",
    "poster": "eKfVzzEazSIjJMrw9ADa2x8ksLz.jpg"
   },
   {
    "title": "The Boroughs",
    "year": "2026",
    "rating": "7.2",
    "poster": "oKxBWbXmnWFO2Wh1QRTtshdfIRa.jpg"
   }
  ]
 },
 {
  "title": "Rotten Tomatoes Worst reviewed movies",
  "more": null,
  "ranked": false,
  "picker": false,
  "items": [
   {
    "title": "Bad Day",
    "year": "2026",
    "rating": "6.1",
    "poster": "73tLeWhmuXxpLvAIkhvy94h5HQ.jpg"
   },
   {
    "title": "The Man with the Bag",
    "year": "2026",
    "rating": "6.6",
    "poster": "s5nq2q5tB9N0nUYsZE9LR1BuQw6.jpg"
   },
   {
    "title": "How to Rob a Bank",
    "year": "2026",
    "rating": "6.7",
    "poster": "ifYDZkr2qkHFz87TNVvlxajOxl5.jpg"
   },
   {
    "title": "The Dog Stars",
    "year": "2026",
    "rating": "7.1",
    "poster": "5O616X9vmRzQdB68PHzBewPittd.jpg"
   },
   {
    "title": "In a Holidaze",
    "year": "2026",
    "rating": "6.2",
    "poster": "xJDXz51NMvxZMnLuw8Li6Z1Obhz.jpg"
   },
   {
    "title": "The Mosquito Bowl",
    "year": "2026",
    "rating": "7.3",
    "poster": "wf5oOf7Em9bBoXniXiXvnGtZ6qs.jpg"
   },
   {
    "title": "Hershey",
    "year": "2026",
    "rating": "9.1",
    "poster": "ojd8Gu2bPsOzdMz6Ip5AYDu4Vki.jpg"
   },
   {
    "title": "By Any Means",
    "year": "2026",
    "rating": "6.9",
    "poster": "85CvGoeXAcSSWy6So2DRD8ItJAN.jpg"
   },
   {
    "title": "Klara and the Sun",
    "year": "2026",
    "rating": "6.2",
    "poster": "xqovj2p6HRsgHxN81qYAYF4StgM.jpg"
   },
   {
    "title": "Street Fighter",
    "year": "2026",
    "rating": "6.5",
    "poster": "dJPT2Uf12X6aFg8i5N67NTpIZ9t.jpg"
   },
   {
    "title": "Practical Magic 2",
    "year": "2026",
    "rating": "7.1",
    "poster": "ogwQOLbCfncjvBhFb5l0OmQH8KC.jpg"
   },
   {
    "title": "Verity",
    "year": "2026",
    "rating": "7.0",
    "poster": "rmaNMA1seHqpjtnYKzyynFAr1g8.jpg"
   },
   {
    "title": "The Holiday",
    "year": "2006",
    "rating": "7.1",
    "poster": "h1ITOpvJN3Tw4Sy60w2QTfYMvdd.jpg"
   },
   {
    "title": "Clashing Through the Snow",
    "year": "2026",
    "rating": "6.2",
    "poster": "95K1Y96ELBDL3M8kyTVb5wocCtX.jpg"
   },
   {
    "title": "The Beast",
    "year": "2026",
    "rating": "5.0",
    "poster": "ocg5JfJP19fodcv5uQUApkmZMdI.jpg"
   },
   {
    "title": "Doomsday",
    "year": "2008",
    "rating": "5.9",
    "poster": "cKUmTyXgmhv8cMRCY9RYTKcAeTn.jpg"
   },
   {
    "title": "A Dog's Perfect Christmas",
    "year": "2026",
    "rating": "7.0",
    "poster": "zvsNAohDHRWcGvbPSD7r3WojpKb.jpg"
   },
   {
    "title": "Animals",
    "year": "2026",
    "rating": "6.8",
    "poster": "iISM36voS1E8gX9BM0DVK0kgi3E.jpg"
   },
   {
    "title": "Way of the Warrior Kid",
    "year": "2026",
    "rating": "7.8",
    "poster": "atI81xXKNVah7PJFBo3aXqQKtnG.jpg"
   },
   {
    "title": "How the Grinch Stole Christmas",
    "year": "2000",
    "rating": "6.8",
    "poster": "8Cb5eOuidzi2l3oBA093WazikHR.jpg"
   }
  ]
 },
 {
  "title": "Rotten Tomatoes Most popular TV",
  "more": null,
  "ranked": false,
  "picker": false,
  "items": [
   {
    "title": "The Body",
    "year": "2026",
    "rating": "8.0",
    "poster": "zleCYDRbW5mKwgZwVK4SNIrKXWx.jpg"
   },
   {
    "title": "FROM",
    "year": "2022",
    "rating": "8.5",
    "poster": "pRtJagIxpfODzzb0T0NAvZSzErC.jpg"
   },
   {
    "title": "Trinity",
    "year": "2026",
    "rating": "6.1",
    "poster": "d5n8wccPZ9UVr4Qx8SpYvXCER4R.jpg"
   },
   {
    "title": "DIG",
    "year": "2026",
    "rating": "6.0",
    "poster": "eyW6V0R0SzG3BqtYKhlZKGBaUCn.jpg"
   },
   {
    "title": "The Lord of the Rings: The Rings of Power",
    "year": "2022",
    "rating": "7.2",
    "poster": "bMXWXKM9ydUmMTNvDnYo9QtCBRt.jpg"
   },
   {
    "title": "Nocturne",
    "year": "2026",
    "rating": "7.6",
    "poster": "nyvXVcPnHEwVmqCdzjjCsu1jqhm.jpg"
   },
   {
    "title": "12 12 12",
    "year": "2026",
    "rating": "6.0",
    "poster": "8q6BvFQuKM1Rud4E9NQDaMGy9EL.jpg"
   },
   {
    "title": "The Hunting Wives",
    "year": "2025",
    "rating": "6.9",
    "poster": "iKL02GmejLCGBJr7XHU82vvqA1C.jpg"
   },
   {
    "title": "Black Doves",
    "year": "2024",
    "rating": "7.1",
    "poster": "srlsyEfIBz2MNWBndVc3opOaNGS.jpg"
   },
   {
    "title": "Percy Jackson and the Olympians",
    "year": "2023",
    "rating": "7.3",
    "poster": "zofPiEpwCRYaezOncTlQwXebHFU.jpg"
   },
   {
    "title": "Time",
    "year": "2021",
    "rating": "7.7",
    "poster": "ozngyBGF4uuxIrs1ZpE8rbPus8S.jpg"
   },
   {
    "title": "Rectify",
    "year": "2013",
    "rating": "7.6",
    "poster": "tm9nQe9165cyjnTz8NB50izwcpJ.jpg"
   },
   {
    "title": "Yellowjackets",
    "year": "2021",
    "rating": "7.4",
    "poster": "fW8ZDhrle0t6gQ0FSrIMWqVhbMl.jpg"
   },
   {
    "title": "MobLand",
    "year": "2025",
    "rating": "8.7",
    "poster": "5Xc7WpWsgflfgEMoBlf9TmWhfbH.jpg"
   },
   {
    "title": "East of Eden",
    "year": "2026",
    "rating": "7.7",
    "poster": "axdUor6gLMTrrB1UF4Qfy0TTSyX.jpg"
   },
   {
    "title": "Phony",
    "year": "2026",
    "rating": "6.9",
    "poster": "iCyQc8cSSHkxUHbkvzbC77owALt.jpg"
   },
   {
    "title": "The Lowdown",
    "year": "2025",
    "rating": "7.0",
    "poster": "jgfHT7oLJtBDlRABiTTEp2AEret.jpg"
   },
   {
    "title": "WAR",
    "year": "2026",
    "rating": "7.3",
    "poster": "AtCR5LMuvwepTi1kipKq878Rbuq.jpg"
   },
   {
    "title": "Stick",
    "year": "2025",
    "rating": "7.4",
    "poster": "3zkHz1s4PpukMJRs3npzbGK10iV.jpg"
   },
   {
    "title": "Slow Horses",
    "year": "2022",
    "rating": "8.1",
    "poster": "AdYr4DjOgXvDUMwu6vEhZy1Rnxk.jpg"
   }
  ]
 },
 {
  "title": "Trending Now",
  "more": "/browse/anime-trending",
  "ranked": false,
  "picker": false,
  "items": [
   {
    "title": "The Laid-Off Cheat-Granting Mage Enjoys a Second Lease on Life",
    "year": "2026",
    "rating": "7.3",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/b207329-6VPeZIDfF4Sr.png"
   },
   {
    "title": "Nia Liston: The Merciless Maiden",
    "year": "2026",
    "rating": "7.4",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx206949-4HYI3YuP0eLI.png"
   },
   {
    "title": "ONE PIECE",
    "year": "1999",
    "rating": "8.7",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx21-ELSYx3yMPcKM.jpg"
   },
   {
    "title": "The Apothecary Diaries Season 3",
    "year": "2026",
    "rating": "8.5",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx195516-MJpUZlOberqH.jpg"
   },
   {
    "title": "The Cold Sato-san is Only Sweet to Me",
    "year": "2026",
    "rating": "6.5",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx209502-C81oN8M4Smlo.jpg"
   },
   {
    "title": "Black Clover Season 2",
    "year": "2026",
    "rating": "8.8",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx195604-tSZcfKbVqSEG.jpg"
   },
   {
    "title": "Hello, I am a Witch and my Crush Wants me to Make a Love Potion!",
    "year": "2026",
    "rating": "7.6",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx207191-VgkIzfH92WoZ.jpg"
   },
   {
    "title": "Chitose Is in the Ramune Bottle 2nd Cour",
    "year": "2026",
    "rating": "7.8",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx198727-BL0JTpg0G8tq.jpg"
   },
   {
    "title": "Even the Student Council Has Its Holes!",
    "year": "2026",
    "rating": "7.5",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx191656-xFHtxM8SUTdU.png"
   },
   {
    "title": "Blue Box Season 2",
    "year": "2026",
    "rating": "8.3",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx189123-0secXELIhkIW.jpg"
   },
   {
    "title": "So What's Wrong with Getting Reborn as a Goblin?",
    "year": "2026",
    "rating": "6.4",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx209219-3yhKlRx0LX3p.jpg"
   },
   {
    "title": "Firefly Wedding",
    "year": "2026",
    "rating": "7.7",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx205909-DM0fAzNQulod.jpg"
   },
   {
    "title": "The Exiled Heavy Knight Knows How to Game the System",
    "year": "2026",
    "rating": "6.8",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx180136-gtMTCRlOD4OE.jpg"
   },
   {
    "title": "Full Clearing Another World under a Goddess with Zero Believers",
    "year": "2026",
    "rating": "6.5",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx205896-ElrV8oVAsuax.jpg"
   },
   {
    "title": "Dragon Ball Super: Beerus",
    "year": "2026",
    "rating": "8.0",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx206814-PVVzRbf1IQpe.jpg"
   },
   {
    "title": "Reborn as a Space Mercenary: I Woke Up Piloting the Strongest Starship!",
    "year": "2026",
    "rating": "6.8",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx186541-caYpLsLmbCh7.jpg"
   },
   {
    "title": "PSYREN",
    "year": "2026",
    "rating": "6.9",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx204011-j45RZoqYbdZK.jpg"
   },
   {
    "title": "The Ramparts of Ice Season 2",
    "year": "2026",
    "rating": "8.4",
    "poster": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx213805-Nokui3uWlIlw.png"
   }
  ]
 }
];
