#!/bin/sh
# Start the exported site separately on 127.0.0.1:4173. Runs sequentially to reduce CPU contention.
set -eu
cd "$(dirname "$0")/../.."
for item in 'home|' 'blog|blog/amazon-ergo-bedrock-saas-evaluation/' 'project|case-studies/negotio-ai/'; do
 name=${item%%|*}
 route=${item#*|}
 npm exec --yes --package=lighthouse -- lighthouse "http://127.0.0.1:4173/$route" --chrome-flags='--headless' --output=json --output-path="audit-results/lighthouse-$name.json" --only-categories=performance,accessibility,seo --quiet
done
# Requires a ChromeDriver matching the installed Chrome. See AUDIT.md for the observed mismatch.
npm exec --yes --package=@axe-core/cli -- axe http://127.0.0.1:4173/ http://127.0.0.1:4173/blog/amazon-ergo-bedrock-saas-evaluation/ http://127.0.0.1:4173/case-studies/negotio-ai/ --save audit-results/axe.json --exit
