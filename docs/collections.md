# Rules of the collections

**English** · [Українська](collections.uk.md)

`npm run docs` writes this file from `src/config/collections.js`.

Conditions of the platform are added to every request: service, country and availability type, or network or studio. The usual order is popularity on TMDB. Numbers are TMDB ids of genres, keywords, networks and studios; `,` means "and", `|` means "or".

## Main

| On screen | English | Rules |
|---|---|---|
| Популярне зараз | Popular now | **series**<br>**films** |
| Популярні серіали | Popular series | **series**, `without_genres=16,10764,10767` |
| Популярні фільми | Popular films | **films**, `without_genres=16` |
| Нові серіали | New series | **series**, premiered in the last 540 days, at least 3 votes, order: premiere date |
| Нові фільми | New films | **films**, premiered in the last 540 days, at least 3 votes, order: premiere date |
| Найкращі серіали | Top series | **series**, vote threshold from the settings, order: rating |
| Найкращі фільми | Top films | **films**, vote threshold from the settings, order: rating |
| Мультсеріали | Animated series | **series**, `with_genres=16` |
| Дитячі мультсеріали | Kids animated series | **series**, `with_genres=16,10762` |
| Повнометражні мультфільми | Animated films | **films**, `with_genres=16`, `with_runtime.gte=60` |
| Сімейний перегляд | Family | **films**, `with_genres=10751`, `certification_country=US`, `certification=G\|PG`, every title is checked: PG at most |
| Усі серіали | All series | **series** |
| Усі фільми | All films | **films** |

## Genres

| On screen | English | Rules |
|---|---|---|
| Фантастика | Sci-fi | **series**, `with_genres=10765`<br>**films**, `with_genres=878` |
| Фентезі | Fantasy | **films**, `with_genres=14` |
| Пригоди | Adventure | **films**, `with_genres=12`<br>**series**, `with_genres=10759` |
| Бойовики | Action | **films**, `with_genres=28` |
| Комедії | Comedy | **films**, `with_genres=35`<br>**series**, `with_genres=35` |
| Драми | Drama | **series**, `with_genres=18`<br>**films**, `with_genres=18` |
| Трилери | Thriller | **films**, `with_genres=53` |
| Детективи | Mystery | **series**, `with_genres=9648`<br>**films**, `with_genres=9648` |
| Кримінал | Crime | **series**, `with_genres=80`<br>**films**, `with_genres=80` |
| Жахи | Horror | **films**, `with_genres=27` |
| Романтичні фільми | Romance | **films**, `with_genres=10749` |
| Історичні фільми | History | **films**, `with_genres=36` |
| Воєнні фільми | War | **films**, `with_genres=10752` |
| Документальні фільми | Documentary films | **films**, `with_genres=99` |
| Документальні серіали | Documentary series | **series**, `with_genres=99` |
| Реаліті-шоу | Reality | **series**, `with_genres=10764` |
| Аніме | Anime | **series**, `with_genres=16`, `with_original_language=ja`<br>**films**, `with_genres=16`, `with_original_language=ja` |
| Анімація для дорослих | Adult animation | **series**, `with_genres=16`, `with_keywords=161919\|315444`<br>**films**, `with_genres=16`, `with_keywords=161919\|315444` |
| Мінісеріали | Miniseries | **series**, `with_type=2` |

## Themes

| On screen | English | Rules |
|---|---|---|
| Серіали з одним сезоном | Series with one season | **series**, `with_status=3\|4`, every title is checked: exactly one season |
| Завершені серіали | Ended series | **series**, `with_status=3` |
| Фільми з рейтингом від 8 | Films rated 8 and above | **films**, `vote_average.gte=8`, vote threshold from the settings, order: rating |
| Серіали з рейтингом від 8 | Series rated 8 and above | **series**, `vote_average.gte=8`, vote threshold from the settings, order: rating |
| Фільми до 90 хвилин | Films under 90 minutes | **films**, `with_runtime.gte=40`, `with_runtime.lte=90` |
| Серіали з короткими епізодами | Series with short episodes | **series**, `with_runtime.gte=1`, `with_runtime.lte=30`, `without_genres=10762` |
| Корейські серіали | Korean series | **series**, `with_original_language=ko` |
| Британські серіали | British series | **series**, `with_origin_country=GB` |
| Європейське кіно | European cinema | **films**, `with_origin_country=FR\|DE\|IT\|ES\|PL\|DK\|SE\|NO\|FI\|NL\|BE\|AT\|CH\|CZ\|PT\|GR\|IE\|IS\|HU\|RO\|UA\|EE\|LV\|LT` |
| Українські фільми та серіали | Ukrainian films and series | **films**, `with_origin_country=UA`<br>**series**, `with_origin_country=UA` |
| Різдвяні та новорічні фільми | Christmas and New Year films | **films**, `with_keywords=207317\|613\|252123\|336526` |
| Про природу та тварин | Nature and animals | **series**, `with_genres=99`, `with_keywords=18330\|9902\|18165\|361118\|221355`<br>**films**, `with_genres=99`, `with_keywords=18330\|9902\|18165\|361118\|221355` |
| Про космос | Space | **films**, `with_keywords=9882\|252634\|3801\|14626\|191132`<br>**series**, `with_keywords=9882\|252634\|3801\|14626\|191132` |
| Про динозаврів | Dinosaurs | **films**, `with_keywords=12616\|383768`<br>**series**, `with_keywords=12616\|383768` |
| Про технології та науку | Technology and science | **series**, `with_genres=99`, `with_keywords=1576\|287067\|14760`<br>**films**, `with_genres=99`, `with_keywords=1576\|287067\|14760` |
| Супергерої | Superheroes | **films**, `with_keywords=9715`<br>**series**, `with_keywords=9715` |
| Приховані перлини | Hidden gems | **films**, `vote_average.gte=7.2`, `vote_count.lte=600`, at least 60 votes, order: rating<br>**series**, `vote_average.gte=7.6`, `vote_count.lte=300`, at least 30 votes, order: rating |
| Класика платформи | Classics of the platform | **films**, `vote_average.gte=7`, older than 20 years, vote threshold from the settings, order: number of votes<br>**series**, `vote_average.gte=7`, older than 15 years, at least 50 votes, order: number of votes |

## Platform rows

| On screen | English | Rules |
|---|---|---|
| Серіали мережі Netflix | Netflix network series | **series**, `with_networks=213` |
| Кримінальні документальні серіали | True crime series | **series**, `with_genres=99,80` |
| Стендап | Stand-up | **films**, `with_keywords=9716\|276162` |
| Disney Animation | Disney Animation | **films**, `with_companies=6125\|171656` |
| Pixar | Pixar | **films**, `with_companies=3`<br>**series**, `with_companies=3` |
| Marvel | Marvel | **films**, `with_companies=420\|7505`<br>**series**, `with_companies=420\|7505\|38679\|13252` |
| Star Wars та Lucasfilm | Star Wars and Lucasfilm | **series**, `with_companies=1\|108270`<br>**films**, `with_companies=1\|108270` |
| National Geographic | National Geographic | **series**, `with_networks=43\|1043`<br>**films**, `with_companies=7521\|114038\|189457` |
| Disney Junior | Disney Junior | **series**, `with_networks=281` |
| Класичні мультфільми Disney | Classic Disney animated films | **films**, `with_companies=2\|3166\|6125\|171656`, `with_genres=16`, older than 25 years, order: number of votes |
| Серіали HBO | HBO series | **series**, `with_networks=49` |
| DC | DC | **films**, `with_companies=9993\|128064\|184898`<br>**series**, `with_companies=9993\|128064\|184898` |
| Warner Bros. | Warner Bros. | **films**, `with_companies=174`<br>**series**, `with_companies=1957` |
| Cartoon Network | Cartoon Network | **series**, `with_networks=56` |
| Adult Swim | Adult Swim | **series**, `with_networks=80` |
| Кримінальні драми | Crime dramas | **series**, `with_genres=80,18` |
| Серіали Apple TV+ | Apple TV+ series | **series**, `with_networks=2552` |
| Фільми Apple Studios | Apple Studios films | **films**, `with_companies=194232` |
| Серіали Prime Video | Prime Video series | **series**, `with_networks=1024` |
| Nickelodeon | Nickelodeon | **series**, `with_networks=13` |
| Nick Jr. | Nick Jr. | **series**, `with_networks=35` |
| Star Trek | Star Trek | **series**, `with_keywords=327763`<br>**films**, `with_keywords=327763` |
| Showtime | Showtime | **series**, `with_networks=67` |

## Kids

| On screen | English | Rules |
|---|---|---|
| Дитячі мультсеріали | Kids animated series | **series**, `with_genres=16,10762`, every title is checked: age from the settings |
| Мультсеріали для 3 років | Series for age 3 | **series**, hand-picked list of 32 titles (`src/config/kids.js`), every title is checked: 6 years at most |
| Мультсеріали для 4 років | Series for age 4 | **series**, hand-picked list of 38 titles (`src/config/kids.js`), every title is checked: 6 years at most |
| Мультсеріали для 5 років | Series for age 5 | **series**, hand-picked list of 35 titles (`src/config/kids.js`), every title is checked: 6 years at most |
| Мультсеріали для 6 років | Series for age 6 | **series**, hand-picked list of 32 titles (`src/config/kids.js`), every title is checked: 6 years at most |
| Нові мультсеріали | New animated series | **series**, `with_genres=16,10762`, premiered in the last 1100 days, every title is checked: age from the settings, order: premiere date |
| Найкращі мультсеріали | Top animated series | **series**, `with_genres=16,10762`, at least 30 votes, every title is checked: age from the settings, order: rating |
| Класика мультсеріалів | Classic animated series | **series**, `with_genres=16,10762`, older than 15 years, every title is checked: age from the settings, order: number of votes |
| Мультсеріали Disney Junior | Disney Junior series | **series**, `with_genres=16`, `with_networks=281\|2991`, every title is checked: age from the settings |
| Мультсеріали Nick Jr. | Nick Jr. series | **series**, `with_genres=16`, `with_networks=35`, every title is checked: age from the settings |
| Мультсеріали PBS Kids | PBS Kids series | **series**, `with_genres=16`, `with_networks=122`, every title is checked: age from the settings |
| Мультсеріали CBeebies | CBeebies series | **series**, `with_genres=16`, `with_networks=166`, every title is checked: age from the settings |
| Повнометражні мультфільми | Animated films | **films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_runtime.gte=60`, every title is checked: 3–6 years |
| Для найменших | For toddlers | **series**, `with_genres=16,10762`, `with_runtime.gte=1`, `with_runtime.lte=15`, every title is checked: up to 3 years |
| Для дошкільнят | For preschoolers | **series**, `with_genres=16,10762`, every title is checked: 3–6 years |
| Розвивальні мультсеріали | Learning | **series**, `with_genres=16`, `with_keywords=18257\|254384\|357892\|378932\|378923\|378931\|294318`, every title is checked: 3–6 years |
| Про тварин | Animals | **series**, `with_genres=16`, `with_keywords=18165\|361118\|267848\|15162\|977\|9902`, every title is checked: 3–6 years<br>**films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_keywords=18165\|361118\|267848\|15162\|977\|9902`, every title is checked: 3–6 years |
| Про машинки | Cars | **series**, `with_genres=16`, `with_keywords=310324\|286354\|156546\|9276\|293629\|191279`, every title is checked: 3–6 years<br>**films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_keywords=310324\|286354\|156546\|9276\|293629\|191279`, every title is checked: 3–6 years |
| Про потяги | Trains | **series**, `with_genres=16`, `with_keywords=13008\|256087\|1544\|163671\|234673\|282843\|238738`, every title is checked: 3–6 years<br>**films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_keywords=13008\|256087\|1544\|163671\|234673\|282843\|238738`, every title is checked: 3–6 years |
| Про динозаврів | Dinosaurs | **series**, `with_genres=16`, `with_keywords=12616\|383768`, every title is checked: 3–6 years<br>**films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_keywords=12616\|383768`, every title is checked: 3–6 years |
| Музичні мультфільми | Music | **series**, `with_genres=16`, `with_keywords=4344\|283297\|12990\|248301\|155467`, every title is checked: 3–6 years<br>**films**, `with_genres=16`, `certification_country=US`, `certification=G`, `with_keywords=4344\|283297\|12990\|248301\|155467`, every title is checked: 3–6 years |
| Короткі мультики до 15 хвилин | Under 15 minutes | **series**, `with_genres=16`, `with_runtime.gte=1`, `with_runtime.lte=15`, every title is checked: age from the settings |
| Для всієї родини | For the whole family | **films**, `with_genres=10751`, `certification_country=US`, `certification=G\|PG`, every title is checked: PG at most |

## 18+

| On screen | English | Rules |
|---|---|---|
| Популярне 18+ | Popular 18+ | **films**, `with_keywords=445\|284535\|301766\|345933\|372918\|378243\|378244\|377541\|375524\|343572\|190370\|155139\|345881\|375625`, `without_genres=16`, every title is checked: nothing about minors, violence or incest |
| Нове 18+ | New 18+ | **films**, `with_keywords=445\|284535\|301766\|345933\|372918\|378243\|378244\|377541\|375524\|343572\|190370\|155139\|345881\|375625`, `without_genres=16`, premiered in the last 1100 days, every title is checked: nothing about minors, violence or incest, order: premiere date |
| Найкраще за оцінками 18+ | Top rated 18+ | **films**, `with_keywords=445\|284535\|301766\|345933\|372918\|378243\|378244\|377541\|375524\|343572\|190370\|155139\|345881\|375625`, `without_genres=16`, at least 10 votes, every title is checked: nothing about minors, violence or incest, order: rating |
| Пародії 18+ | Parodies 18+ | **films**, `with_keywords=155139`, `without_genres=16`, every title is checked: nothing about minors, violence or incest |
| Класика 18+ | Classics 18+ | **films**, `with_keywords=445\|284535\|301766\|345933\|372918\|378243\|378244\|377541\|375524\|343572\|190370\|155139\|345881\|375625`, `without_genres=16`, older than 25 years, every title is checked: nothing about minors, violence or incest, order: number of votes |
| Усе 18+ | Everything 18+ | **films**, `with_keywords=445\|284535\|301766\|345933\|372918\|378243\|378244\|377541\|375524\|343572\|190370\|155139\|345881\|375625`, `without_genres=16`, every title is checked: nothing about minors, violence or incest, order: number of votes |
