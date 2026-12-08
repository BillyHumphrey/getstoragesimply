---
layout: layouts/page.njk
permalink: /photo-credits/
title: Photo credits
kicker: Credits
dek: The photos on this site are free-to-use images from Pexels photographers. Thank you to each of them.
description: Photographers and sources for the photos on Get Storage Simply.
robots: noindex
---

Each photo below is used under the [Pexels license](https://www.pexels.com/license/), which allows free use without a credit. I credit them anyway. None of these photos shows or implies a storage company, and none of them is a photo of a facility I wrote about.

<ul class="credit-list">
{%- for item in photos.photos | dictsort %}
  <li>
    <img src="/assets/photos/{{ item[0] }}-card-480.webp" width="480" height="320" alt="{{ item[1].alt }}" loading="lazy" decoding="async">
    <p><strong>{{ item[1].title }}</strong><br>
    Photo by <a href="{{ item[1].photographerUrl }}">{{ item[1].photographer }}</a> on <a href="{{ item[1].url }}">Pexels</a>.</p>
  </li>
{%- endfor %}
</ul>
