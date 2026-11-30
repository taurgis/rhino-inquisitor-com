---
title: "{{ replace .Name "-" " " | title }}"
description: "Add a concise summary for search and sharing."
lastmod: {{ .Date }}
heroImage: ""
# heroImageAlt: "Describe the hero image itself. Social previews use this text, not the title."
url: "/{{ .File.ContentBaseName | urlize }}/"
draft: true
# author: "Thomas Theunen"
# canonical: "https://www.rhino-inquisitor.com/{{ .File.ContentBaseName | urlize }}/"
# aliases:
#   - "/legacy-path/"
# seo:
#   noindex: false
#   ogImage: "/images/pages/{{ .File.ContentBaseName | urlize }}/og.jpg"
#   twitterCard: summary_large_image
# params:
#   primaryTopic: "about"
#   contentType: article
#   summary:
#     - "Keep page summaries short and editorial."
#   featuredHome: false
---