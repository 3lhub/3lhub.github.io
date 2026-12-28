# Rules of the collections

**English** · [Українська](collections.uk.md)

`npm run docs` writes this file from `src/config/collections.js`.

Conditions of the platform are added to every request: service, country and availability type, or network or studio. The usual order is popularity on TMDB. Numbers are TMDB ids of genres, keywords, networks and studios; `,` means "and", `|` means "or".

## Main

| Collection | Rules |
|---|---|
| Popular now | **series**<br>**films** |
| Popular series | **series**, `without_genres=16,10764,10767` |
| Popular films | **films**, `without_genres=16` |
| New series | **series**, premiered in the last 540 days, at least 3 votes, order: premiere date |
| New films | **films**, premiered in the last 540 days, at least 3 votes, order: premiere date |
| Top series | **series**, vote threshold from the settings, order: rating |
| Top films | **films**, vote threshold from the settings, order: rating |
| Animated series | **series**, `with_genres=16` |
| Kids animated series | **series**, `with_genres=16,10762` |
| Animated films | **films**, `with_genres=16`, `with_runtime.gte=60` |
| Family | **films**, `with_genres=10751`, `certification_country=US`, `certification=G\|PG`, every title is checked: PG at most |
| All series | **series** |
| All films | **films** |

## Genres

| Collection | Rules |
|---|---|
| Sci-fi | **series**, `with_genres=10765`<br>**films**, `with_genres=878` |
| Fantasy | **films**, `with_genres=14` |
| Adventure | **films**, `with_genres=12`<br>**series**, `with_genres=10759` |
| Action | **films**, `with_genres=28` |
| Comedy | **films**, `with_genres=35`<br>**series**, `with_genres=35` |
| Drama | **series**, `with_genres=18`<br>**films**, `with_genres=18` |
| Thriller | **films**, `with_genres=53` |
| Mystery | **series**, `with_genres=9648`<br>**films**, `with_genres=9648` |
| Crime | **series**, `with_genres=80`<br>**films**, `with_genres=80` |
| Horror | **films**, `with_genres=27` |
| Romance | **films**, `with_genres=10749` |
| History | **films**, `with_genres=36` |
| War | **films**, `with_genres=10752` |
| Documentary films | **films**, `with_genres=99` |
| Documentary series | **series**, `with_genres=99` |
| Reality | **series**, `with_genres=10764` |
| Anime | **series**, `with_genres=16`, `with_original_language=ja`<br>**films**, `with_genres=16`, `with_original_language=ja` |
| Adult animation | **series**, `with_genres=16`, `with_keywords=161919\|315444`<br>**films**, `with_genres=16`, `with_keywords=161919\|315444` |
| Miniseries | **series**, `with_type=2` |

## Themes

| Collection | Rules |
|---|---|
| Series with one season | **series**, `with_status=3\|4`, every title is checked: exactly one season |
| Ended series | **series**, `with_status=3` |
| Films rated 8 and above | **films**, `vote_average.gte=8`, vote threshold from the settings, order: rating |
| Series rated 8 and above | **series**, `vote_average.gte=8`, vote threshold from the settings, order: rating |
| Films under 90 minutes | **films**, `with_runtime.gte=40`, `with_runtime.lte=90` |
| Series with short episodes | **series**, `with_runtime.gte=1`, `with_runtime.lte=30`, `without_genres=10762` |
| Korean series | **series**, `with_original_language=ko` |
| British series | **series**, `with_origin_country=GB` |
| European cinema | **films**, `with_origin_country=FR\|DE\|IT\|ES\|PL\|DK\|SE\|NO\|FI\|NL\|BE\|AT\|CH\|CZ\|PT\|GR\|IE\|IS\|HU\|RO\|UA\|EE\|LV\|LT` |
| Ukrainian films and series | **films**, `with_origin_country=UA`<br>**series**, `with_origin_country=UA` |
| Christmas and New Year films | **films**, `with_keywords=207317\|613\|252123\|336526` |
| Nature and animals | **series**, `with_genres=99`, `with_keywords=18330\|9902\|18165\|361118\|221355`<br>**films**, `with_genres=99`, `with_keywords=18330\|9902\|18165\|361118\|221355` |
| Space | **films**, `with_keywords=9882\|252634\|3801\|14626\|191132`<br>**series**, `with_keywords=9882\|252634\|3801\|14626\|191132` |
| Dinosaurs | **films**, `with_keywords=12616\|383768`<br>**series**, `with_keywords=12616\|383768` |
| Technology and science | **series**, `with_genres=99`, `with_keywords=1576\|287067\|14760`<br>**films**, `with_genres=99`, `with_keywords=1576\|287067\|14760` |
| Superheroes | **films**, `with_keywords=9715`<br>**series**, `with_keywords=9715` |
| Hidden gems | **films**, `vote_average.gte=7.2`, `vote_count.lte=600`, at least 60 votes, order: rating<br>**series**, `vote_average.gte=7.6`, `vote_count.lte=300`, at least 30 votes, order: rating |
| Classics of the platform | **films**, `vote_average.gte=7`, older than 20 years, vote threshold from the settings, order: number of votes<br>**series**, `vote_average.gte=7`, older than 15 years, at least 50 votes, order: number of votes |

## Platform rows

| Collection | Rules |
|---|---|
| Netflix network series | **series**, `with_networks=213` |
| True crime series | **series**, `with_genres=99,80` |
| Stand-up | **films**, `with_keywords=9716\|276162` |
| Disney Animation | **films**, `with_companies=6125\|171656` |
| Pixar | **films**, `with_companies=3`<br>**series**, `with_companies=3` |
| Marvel | **films**, `with_companies=420\|7505`<br>**series**, `with_companies=420\|7505\|38679\|13252` |
| Star Wars and Lucasfilm | **series**, `with_companies=1\|108270`<br>**films**, `with_companies=1\|108270` |
| National Geographic | **series**, `with_networks=43\|1043`<br>**films**, `with_companies=7521\|114038\|189457` |
| Disney Junior | **series**, `with_networks=281` |
| Classic Disney animated films | **films**, `with_companies=2\|3166\|6125\|171656`, `with_genres=16`, older than 25 years, order: number of votes |
| HBO series | **series**, `with_networks=49` |
| DC | **films**, `with_companies=9993\|128064\|184898`<br>**series**, `with_companies=9993\|128064\|184898` |
| Warner Bros. | **films**, `with_companies=174`<br>**series**, `with_companies=1957` |
| Cartoon Network | **series**, `with_networks=56` |
| Adult Swim | **series**, `with_networks=80` |
| Crime dramas | **series**, `with_genres=80,18` |
| Apple TV+ series | **series**, `with_networks=2552` |
| Apple Studios films | **films**, `with_companies=194232` |
| Prime Video series | **series**, `with_networks=1024` |
| Nickelodeon | **series**, `with_networks=13` |
| Nick Jr. | **series**, `with_networks=35` |
| Star Trek | **series**, `with_keywords=327763`<br>**films**, `with_keywords=327763` |
| Showtime | **series**, `with_networks=67` |

## Kids

| Collection | Rules |
|---|---|
| Kids animated series | **series**, `with_genres=16,10762`, every title is checked: age from the settings |
| Series for age 3 | **series**, hand-picked list of 32 titles (`src/config/kids.js`), every title is checked: 6 years at most |
| Series for age 4 | **series**, hand-picked list of 38 titles (`src/config/kids.js`), every title is checked: 6 years at most |
| Series for age 5 | **series**, hand-picked list of 35 titles (`src/config/kids.js`), every title is checked: 6 years at most |
| Series for age 6 | **series**, hand-picked list of 32 titles (`src/config/kids.js`), every title is checked: 6 years at most |
| New animated series | **series**, `with_genres=16,10762`, premiered in the last 1100 days, every title is checked: age from the settings, order: premiere date |
| Top animated series | **series**, `with_genres=16,10762`, at least 30 votes, every title is checked: age from the settings, order: rating |
| Classic animated series | **series**, `with_genres=16,10762`, older than 15 years, every title is checked: age from the settings, order: number of votes |
| Disney Junior series | **series**, `with_genres=16`, `with_networks=281\|2991`, every title is checked: age from the settings |
| Nick Jr. series | **series**, `with_genres=16`, `with_networks=35`, every title is checked: age from the settings |
| PBS Kids series | **series**, `with_genres=16`, `with_networks=122`, every title is checked: age from the settings |
| CBeebies series | **series**, `with_genres=16`, `with_networks=166`, every title is checked: age from the settings |
| Animated films | **films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_runtime.gte=60`, every title is checked: 3–6 years |
| For toddlers | **series**, `with_genres=16,10762`, `with_runtime.gte=1`, `with_runtime.lte=15`, every title is checked: up to 3 years |
| For preschoolers | **series**, `with_genres=16,10762`, every title is checked: 3–6 years |
| Learning | **series**, `with_genres=16`, `with_keywords=18257\|254384\|357892\|378932\|378923\|378931\|294318`, every title is checked: 3–6 years |
| Animals | **series**, `with_genres=16`, `with_keywords=18165\|361118\|267848\|15162\|977\|9902`, every title is checked: 3–6 years<br>**films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_keywords=18165\|361118\|267848\|15162\|977\|9902`, every title is checked: 3–6 years |
| Cars | **series**, `with_genres=16`, `with_keywords=310324\|286354\|156546\|9276\|293629\|191279`, every title is checked: 3–6 years<br>**films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_keywords=310324\|286354\|156546\|9276\|293629\|191279`, every title is checked: 3–6 years |
| Trains | **series**, `with_genres=16`, `with_keywords=13008\|256087\|1544\|163671\|234673\|282843\|238738`, every title is checked: 3–6 years<br>**films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_keywords=13008\|256087\|1544\|163671\|234673\|282843\|238738`, every title is checked: 3–6 years |
| Dinosaurs | **series**, `with_genres=16`, `with_keywords=12616\|383768`, every title is checked: 3–6 years<br>**films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_keywords=12616\|383768`, every title is checked: 3–6 years |
| Music | **series**, `with_genres=16`, `with_keywords=4344\|283297\|12990\|248301\|155467`, every title is checked: 3–6 years<br>**films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_keywords=4344\|283297\|12990\|248301\|155467`, every title is checked: 3–6 years |
| Under 15 minutes | **series**, `with_genres=16`, `with_runtime.gte=1`, `with_runtime.lte=15`, every title is checked: age from the settings |
| For the whole family | **films**, `with_genres=10751`, `certification_country=US`, `certification=G\|PG`, every title is checked: PG at most |
| Fairy tales | **series**, `with_genres=16`, `with_keywords=3205`, every title is checked: 3–6 years<br>**films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_keywords=3205`, every title is checked: 3–6 years |
| Dragons | **series**, `with_genres=16`, `with_keywords=12554`, every title is checked: 3–6 years<br>**films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_keywords=12554`, every title is checked: 3–6 years |
| Pirates | **series**, `with_genres=16`, `with_keywords=12988`, every title is checked: 3–6 years<br>**films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_keywords=12988`, every title is checked: 3–6 years |
| Robots | **series**, `with_genres=16`, `with_keywords=14544`, every title is checked: 3–6 years<br>**films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_keywords=14544`, every title is checked: 3–6 years |
| Friendship | **series**, `with_genres=16`, `with_keywords=6054`, every title is checked: 3–6 years<br>**films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_keywords=6054`, every title is checked: 3–6 years |
| Toy Story | **films**, all films of the TMDB collections [10194](https://www.themoviedb.org/collection/10194), every title is checked: PG at most |
| Shrek and Puss in Boots | **films**, all films of the TMDB collections [2150](https://www.themoviedb.org/collection/2150), [94602](https://www.themoviedb.org/collection/94602), every title is checked: PG at most |
| Ice Age | **films**, all films of the TMDB collections [8354](https://www.themoviedb.org/collection/8354), every title is checked: PG at most |
| Madagascar | **films**, all films of the TMDB collections [14740](https://www.themoviedb.org/collection/14740), every title is checked: PG at most |
| Cars | **films**, all films of the TMDB collections [87118](https://www.themoviedb.org/collection/87118), every title is checked: PG at most |
| Kung Fu Panda | **films**, all films of the TMDB collections [77816](https://www.themoviedb.org/collection/77816), every title is checked: PG at most |
| Despicable Me and Minions | **films**, all films of the TMDB collections [86066](https://www.themoviedb.org/collection/86066), [544669](https://www.themoviedb.org/collection/544669), every title is checked: PG at most |
| How to Train Your Dragon | **films**, all films of the TMDB collections [89137](https://www.themoviedb.org/collection/89137), every title is checked: PG at most |
| Frozen | **films**, all films of the TMDB collections [386382](https://www.themoviedb.org/collection/386382), every title is checked: PG at most |
| The Lion King | **films**, all films of the TMDB collections [94032](https://www.themoviedb.org/collection/94032), every title is checked: PG at most |
| Moana | **films**, all films of the TMDB collections [1241984](https://www.themoviedb.org/collection/1241984), every title is checked: PG at most |
| Zootopia | **films**, all films of the TMDB collections [1084247](https://www.themoviedb.org/collection/1084247), every title is checked: PG at most |
| Paddington | **films**, all films of the TMDB collections [488924](https://www.themoviedb.org/collection/488924), every title is checked: PG at most |

## 18+

| Collection | Rules |
|---|---|
| Popular 18+ | **films**, `with_keywords=445\|284535\|301766\|345933\|372918\|378243\|378244\|377541\|375524\|343572\|190370\|155139\|345881\|375625`, `without_genres=16`, every title is checked: nothing about minors, violence or incest |
| New 18+ | **films**, `with_keywords=445\|284535\|301766\|345933\|372918\|378243\|378244\|377541\|375524\|343572\|190370\|155139\|345881\|375625`, `without_genres=16`, premiered in the last 1100 days, every title is checked: nothing about minors, violence or incest, order: premiere date |
| Top rated 18+ | **films**, `with_keywords=445\|284535\|301766\|345933\|372918\|378243\|378244\|377541\|375524\|343572\|190370\|155139\|345881\|375625`, `without_genres=16`, at least 10 votes, every title is checked: nothing about minors, violence or incest, order: rating |
| Parodies 18+ | **films**, `with_keywords=155139`, `without_genres=16`, every title is checked: nothing about minors, violence or incest |
| Classics 18+ | **films**, `with_keywords=445\|284535\|301766\|345933\|372918\|378243\|378244\|377541\|375524\|343572\|190370\|155139\|345881\|375625`, `without_genres=16`, older than 25 years, every title is checked: nothing about minors, violence or incest, order: number of votes |
| Everything 18+ | **films**, `with_keywords=445\|284535\|301766\|345933\|372918\|378243\|378244\|377541\|375524\|343572\|190370\|155139\|345881\|375625`, `without_genres=16`, every title is checked: nothing about minors, violence or incest, order: number of votes |

## Trending

| Collection | Rules |
|---|---|
| Trending today | **films**, `trending/movie/day`<br>**series**, `trending/tv/day` |
| Trending this week | **films**, `trending/movie/week`<br>**series**, `trending/tv/week` |

## By mood

| Collection | Rules |
|---|---|
| For one evening | **films**, `with_runtime.gte=60`, `with_runtime.lte=100`, `vote_average.gte=6.8`, at least 300 votes |
| A miniseries for the weekend | **series**, `with_type=2`, `vote_average.gte=7.5`, at least 100 votes |
| For a good mood | **films**, `with_genres=35`, `without_genres=27,53,80`, `vote_average.gte=7`, at least 500 votes |
| The whole family together | **films**, `with_genres=10751`, `certification_country=US`, `certification=G\|PG`, every title is checked: PG at most |

## Best by year

| Collection | Rules |
|---|---|
| Best of all time | **films**, at least 5000 votes, order: rating<br>**series**, at least 1000 votes, order: rating |
| Best of 2026 | **films**, `primary_release_date.gte=2026-01-01`, `primary_release_date.lte=2026-12-31`, at least 200 votes, order: rating<br>**series**, `first_air_date.gte=2026-01-01`, `first_air_date.lte=2026-12-31`, at least 80 votes, order: rating |
| Best of 2025 | **films**, `primary_release_date.gte=2025-01-01`, `primary_release_date.lte=2025-12-31`, at least 800 votes, order: rating<br>**series**, `first_air_date.gte=2025-01-01`, `first_air_date.lte=2025-12-31`, at least 250 votes, order: rating |
| Best of 2024 | **films**, `primary_release_date.gte=2024-01-01`, `primary_release_date.lte=2024-12-31`, at least 800 votes, order: rating<br>**series**, `first_air_date.gte=2024-01-01`, `first_air_date.lte=2024-12-31`, at least 250 votes, order: rating |
| Best of 2023 | **films**, `primary_release_date.gte=2023-01-01`, `primary_release_date.lte=2023-12-31`, at least 800 votes, order: rating<br>**series**, `first_air_date.gte=2023-01-01`, `first_air_date.lte=2023-12-31`, at least 250 votes, order: rating |
| Best of 2022 | **films**, `primary_release_date.gte=2022-01-01`, `primary_release_date.lte=2022-12-31`, at least 800 votes, order: rating<br>**series**, `first_air_date.gte=2022-01-01`, `first_air_date.lte=2022-12-31`, at least 250 votes, order: rating |
| Best of 2021 | **films**, `primary_release_date.gte=2021-01-01`, `primary_release_date.lte=2021-12-31`, at least 800 votes, order: rating<br>**series**, `first_air_date.gte=2021-01-01`, `first_air_date.lte=2021-12-31`, at least 250 votes, order: rating |
| Best of the 2010s | **films**, `primary_release_date.gte=2010-01-01`, `primary_release_date.lte=2019-12-31`, at least 1500 votes, order: rating<br>**series**, `first_air_date.gte=2010-01-01`, `first_air_date.lte=2019-12-31`, at least 400 votes, order: rating |
| Best of the 2000s | **films**, `primary_release_date.gte=2000-01-01`, `primary_release_date.lte=2009-12-31`, at least 1500 votes, order: rating<br>**series**, `first_air_date.gte=2000-01-01`, `first_air_date.lte=2009-12-31`, at least 400 votes, order: rating |
| Best of the 1990s | **films**, `primary_release_date.gte=1990-01-01`, `primary_release_date.lte=1999-12-31`, at least 1500 votes, order: rating<br>**series**, `first_air_date.gte=1990-01-01`, `first_air_date.lte=1999-12-31`, at least 400 votes, order: rating |
| Best of the 1980s | **films**, `primary_release_date.gte=1980-01-01`, `primary_release_date.lte=1989-12-31`, at least 1500 votes, order: rating<br>**series**, `first_air_date.gte=1980-01-01`, `first_air_date.lte=1989-12-31`, at least 400 votes, order: rating |
| Best of the 1970s | **films**, `primary_release_date.gte=1970-01-01`, `primary_release_date.lte=1979-12-31`, at least 1500 votes, order: rating<br>**series**, `first_air_date.gte=1970-01-01`, `first_air_date.lte=1979-12-31`, at least 400 votes, order: rating |

## Franchises

| Collection | Rules |
|---|---|
| Harry Potter and Fantastic Beasts | **films**, all films of the TMDB collections [1241](https://www.themoviedb.org/collection/1241), [435259](https://www.themoviedb.org/collection/435259) |
| The Lord of the Rings and The Hobbit | **films**, all films of the TMDB collections [119](https://www.themoviedb.org/collection/119), [121938](https://www.themoviedb.org/collection/121938) |
| Star Wars | **films**, all films of the TMDB collections [10](https://www.themoviedb.org/collection/10) |
| The Avengers and their heroes | **films**, all films of the TMDB collections [86311](https://www.themoviedb.org/collection/86311), [131292](https://www.themoviedb.org/collection/131292), [131295](https://www.themoviedb.org/collection/131295), [131296](https://www.themoviedb.org/collection/131296), [284433](https://www.themoviedb.org/collection/284433) |
| Spider-Man | **films**, all films of the TMDB collections [556](https://www.themoviedb.org/collection/556), [125574](https://www.themoviedb.org/collection/125574), [531241](https://www.themoviedb.org/collection/531241), [573436](https://www.themoviedb.org/collection/573436) |
| Batman | **films**, all films of the TMDB collections [120794](https://www.themoviedb.org/collection/120794), [263](https://www.themoviedb.org/collection/263) |
| X-Men | **films**, all films of the TMDB collections [748](https://www.themoviedb.org/collection/748) |
| James Bond | **films**, all films of the TMDB collections [645](https://www.themoviedb.org/collection/645) |
| Mission: Impossible | **films**, all films of the TMDB collections [87359](https://www.themoviedb.org/collection/87359) |
| Fast & Furious | **films**, all films of the TMDB collections [9485](https://www.themoviedb.org/collection/9485) |
| Jurassic Park | **films**, all films of the TMDB collections [328](https://www.themoviedb.org/collection/328) |
| Pirates of the Caribbean | **films**, all films of the TMDB collections [295](https://www.themoviedb.org/collection/295) |
| Indiana Jones | **films**, all films of the TMDB collections [84](https://www.themoviedb.org/collection/84) |
| Back to the Future | **films**, all films of the TMDB collections [264](https://www.themoviedb.org/collection/264) |
| The Matrix | **films**, all films of the TMDB collections [2344](https://www.themoviedb.org/collection/2344) |
| The Godfather | **films**, all films of the TMDB collections [230](https://www.themoviedb.org/collection/230) |
| The Terminator | **films**, all films of the TMDB collections [528](https://www.themoviedb.org/collection/528) |
| Alien | **films**, all films of the TMDB collections [8091](https://www.themoviedb.org/collection/8091) |
| Rocky and Creed | **films**, all films of the TMDB collections [1575](https://www.themoviedb.org/collection/1575), [553717](https://www.themoviedb.org/collection/553717) |
| John Wick | **films**, all films of the TMDB collections [404609](https://www.themoviedb.org/collection/404609) |
| The Hunger Games | **films**, all films of the TMDB collections [131635](https://www.themoviedb.org/collection/131635), [1701563](https://www.themoviedb.org/collection/1701563) |
| Dune | **films**, all films of the TMDB collections [726871](https://www.themoviedb.org/collection/726871) |
| Knives Out | **films**, all films of the TMDB collections [722971](https://www.themoviedb.org/collection/722971) |
| Home Alone | **films**, all films of the TMDB collections [9888](https://www.themoviedb.org/collection/9888) |
| Toy Story | **films**, all films of the TMDB collections [10194](https://www.themoviedb.org/collection/10194) |
| Shrek and Puss in Boots | **films**, all films of the TMDB collections [2150](https://www.themoviedb.org/collection/2150), [94602](https://www.themoviedb.org/collection/94602) |
| Ice Age | **films**, all films of the TMDB collections [8354](https://www.themoviedb.org/collection/8354) |
| Madagascar | **films**, all films of the TMDB collections [14740](https://www.themoviedb.org/collection/14740) |
| Cars | **films**, all films of the TMDB collections [87118](https://www.themoviedb.org/collection/87118) |
| Kung Fu Panda | **films**, all films of the TMDB collections [77816](https://www.themoviedb.org/collection/77816) |
| Despicable Me and Minions | **films**, all films of the TMDB collections [86066](https://www.themoviedb.org/collection/86066), [544669](https://www.themoviedb.org/collection/544669) |
| How to Train Your Dragon | **films**, all films of the TMDB collections [89137](https://www.themoviedb.org/collection/89137) |
| Frozen | **films**, all films of the TMDB collections [386382](https://www.themoviedb.org/collection/386382) |
| The Lion King | **films**, all films of the TMDB collections [94032](https://www.themoviedb.org/collection/94032) |
| Moana | **films**, all films of the TMDB collections [1241984](https://www.themoviedb.org/collection/1241984) |
| Zootopia | **films**, all films of the TMDB collections [1084247](https://www.themoviedb.org/collection/1084247) |
| Paddington | **films**, all films of the TMDB collections [488924](https://www.themoviedb.org/collection/488924) |

## Topics

| Collection | Rules |
|---|---|
| Based on true events | **films**, `with_keywords=9672`, at least 150 votes<br>**series**, `with_keywords=9672`, at least 50 votes |
| Based on books | **films**, `with_keywords=818\|246466`, at least 150 votes<br>**series**, `with_keywords=818\|246466`, at least 50 votes |
| Based on video games | **films**, `with_keywords=41645`, at least 50 votes<br>**series**, `with_keywords=41645`, at least 17 votes |
| Time travel | **films**, `with_keywords=4379`, at least 150 votes<br>**series**, `with_keywords=4379`, at least 50 votes |
| Heists | **films**, `with_keywords=10051`, at least 150 votes<br>**series**, `with_keywords=10051`, at least 50 votes |
| Mafia and gangsters | **films**, `with_keywords=10391\|3149`, at least 150 votes<br>**series**, `with_keywords=10391\|3149`, at least 50 votes |
| Spies | **films**, `with_keywords=470`, at least 150 votes<br>**series**, `with_keywords=470`, at least 50 votes |
| Post-apocalypse and dystopia | **films**, `with_keywords=4458\|4565`, at least 150 votes<br>**series**, `with_keywords=4458\|4565`, at least 50 votes |
| Survival | **films**, `with_keywords=10349`, at least 150 votes<br>**series**, `with_keywords=10349`, at least 50 votes |
| World War II | **films**, `with_keywords=1956`, at least 150 votes<br>**series**, `with_keywords=1956`, at least 50 votes |
| Biographies | **films**, `with_keywords=5565`, at least 150 votes<br>**series**, `with_keywords=5565`, at least 50 votes |
| Whodunits | **films**, `with_keywords=12570`, at least 50 votes<br>**series**, `with_keywords=12570`, at least 17 votes |
| With a plot twist | **films**, `with_keywords=275311`, at least 50 votes<br>**series**, `with_keywords=275311`, at least 17 votes |
| Sports | **films**, `with_keywords=6075`, at least 150 votes<br>**series**, `with_keywords=6075`, at least 50 votes |
| Cooking and chefs | **films**, `with_keywords=1918\|18293`, at least 50 votes<br>**series**, `with_keywords=1918\|18293`, at least 17 votes |
| Doctors and hospitals | **films**, `with_keywords=208788\|11612`, at least 50 votes<br>**series**, `with_keywords=208788\|11612`, at least 17 votes |
| Martial arts | **films**, `with_keywords=779`, at least 150 votes<br>**series**, `with_keywords=779`, at least 50 votes |
| Vampires | **films**, `with_keywords=3133`, at least 150 votes<br>**series**, `with_keywords=3133`, at least 50 votes |
| Road trips | **films**, `with_keywords=7312`, at least 150 votes<br>**series**, `with_keywords=7312`, at least 50 votes |
| Coming of age | **films**, `with_keywords=10683`, at least 150 votes<br>**series**, `with_keywords=10683`, at least 50 votes |

## Ukrainian

| Collection | Rules |
|---|---|
| New Ukrainian films | **films**, `with_origin_country=UA`, premiered in the last 1500 days, order: premiere date |
| Ukrainian series | **series**, `with_origin_country=UA` |
| Best Ukrainian films | **films**, `with_origin_country=UA`, at least 20 votes, order: rating |
| Ukrainian documentaries | **films**, `with_origin_country=UA`, `with_genres=99`<br>**series**, `with_origin_country=UA`, `with_genres=99` |
| Ukraine on screen | **films**, `with_keywords=272265`<br>**series**, `with_keywords=272265` |
