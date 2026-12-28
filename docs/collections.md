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

## 18+

| Collection | Rules |
|---|---|
| Popular 18+ | **films**, `with_keywords=445\|284535\|301766\|345933\|372918\|378243\|378244\|377541\|375524\|343572\|190370\|155139\|345881\|375625`, `without_genres=16`, every title is checked: nothing about minors, violence or incest |
| New 18+ | **films**, `with_keywords=445\|284535\|301766\|345933\|372918\|378243\|378244\|377541\|375524\|343572\|190370\|155139\|345881\|375625`, `without_genres=16`, premiered in the last 1100 days, every title is checked: nothing about minors, violence or incest, order: premiere date |
| Top rated 18+ | **films**, `with_keywords=445\|284535\|301766\|345933\|372918\|378243\|378244\|377541\|375524\|343572\|190370\|155139\|345881\|375625`, `without_genres=16`, at least 10 votes, every title is checked: nothing about minors, violence or incest, order: rating |
| Parodies 18+ | **films**, `with_keywords=155139`, `without_genres=16`, every title is checked: nothing about minors, violence or incest |
| Classics 18+ | **films**, `with_keywords=445\|284535\|301766\|345933\|372918\|378243\|378244\|377541\|375524\|343572\|190370\|155139\|345881\|375625`, `without_genres=16`, older than 25 years, every title is checked: nothing about minors, violence or incest, order: number of votes |
| Everything 18+ | **films**, `with_keywords=445\|284535\|301766\|345933\|372918\|378243\|378244\|377541\|375524\|343572\|190370\|155139\|345881\|375625`, `without_genres=16`, every title is checked: nothing about minors, violence or incest, order: number of votes |
