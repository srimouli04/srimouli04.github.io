# Run after `bundle exec jekyll build` with the same Ruby environment.
require 'nokogiri'
require 'uri'
require 'json'
require 'yaml'
require 'date'

root = File.expand_path('../_site', __dir__)
abort 'Build the site first: bundle exec jekyll build' unless Dir.exist?(root)
errors = []
checks = 0
%w[index.html writing/index.html about/index.html dispatch/index.html dispatch/archive/index.html dispatch/feed.xml 404.html feed.xml sitemap.xml assets/studio.css assets/technical.css assets/studio.js assets/reader.css assets/reader.js].each do |path|
  errors << "Missing output: #{path}" unless File.file?(File.join(root, path))
end

# Verify every existing published post keeps its legacy URL and the new reader.
Dir.glob(File.expand_path('../_posts/*.md', __dir__)).each do |source|
  next unless File.basename(source).match?(/^\d{4}-\d{2}-\d{2}-(.+)\.md$/)
  metadata = YAML.safe_load(File.read(source).split(/^---\s*$\n?/)[1], permitted_classes: [Date, Time])
  next if metadata['published'] == false
  filename = File.basename(source)
  year = filename[0, 4]
  slug = filename.sub(/^\d{4}-\d{2}-\d{2}-/, '').sub(/\.md$/, '')
  output = File.join(root, year, "#{slug}.html")
  unless File.file?(output)
    errors << "Legacy permalink missing: #{year}/#{slug}.html"
    next
  end
  post = Nokogiri::HTML(File.read(output))
  errors << "Missing reader in #{output}" unless post.at_css('.prose')
  if post.at_css('.prose h2')
    errors << "Missing side outline in #{output}" unless post.at_css('.engineering-reader > .reader-sidebar .article-toc[open]')
    errors << "Outline inside reading column in #{output}" if post.at_css('.reading-shell .article-toc')
    checks += 2
  end
  expected_wide = metadata['reader_width'] == 'wide'
  errors << "Incorrect reader width in #{output}" unless !!post.at_css('.reader-wide') == expected_wide
  errors << "Missing PDF action in #{output}" unless post.at_css('button[data-export-pdf]')
  canonical = post.at_css('link[rel="canonical"]')['href']
  share = post.at_css('.article-actions a')
  shared_url = share && URI.decode_www_form(URI(share['href']).query.to_s).to_h['url']
  errors << "Incorrect LinkedIn share URL in #{output}" unless shared_url == canonical
  attribution = post.at_css('.print-attribution')
  attribution_links = attribution ? attribution.css('a').map { |link| link['href'] } : []
  [canonical, 'https://srimouli04.github.io', 'https://www.linkedin.com/in/srimouli/'].each do |url|
    errors << "Missing PDF attribution #{url} in #{output}" unless attribution_links.include?(url)
  end
  if metadata['revised']
    revision = metadata['revised'].strftime('%Y-%m-%d')
    errors << "Missing revision date in #{output}" unless post.at_css(".reading-meta time[datetime='#{revision}']")&.text&.start_with?('Revised ')
    errors << "Missing takeaways in revised article #{output}" unless post.css('.article-brief li').size >= 2
    %w[Autoencoder r4beginners].each do |example|
      next unless slug == example
      %w[References].each do |heading|
        errors << "Missing #{heading} in #{output}" unless post.css('.prose h2').any? { |node| node.text == heading }
      end
      errors << "Too few original references in #{output}" unless post.css('.prose a[href^="https://"]').size >= 3
    end
    checks += 4
  end
  checks += 7
end

# Check internal navigation and image URLs on the redesigned pages.
paths = ['index.html', 'writing/index.html', 'about/index.html'] + Dir.glob(File.join(root, 'dispatch/**/*.html')).map { |path| path.delete_prefix("#{root}/") } + Dir.glob(File.join(root, '20*/*.html')).map { |path| path.delete_prefix("#{root}/") }
paths.each do |path|
  document = Nokogiri::HTML(File.read(File.join(root, path)))
  errors << "Expected exactly one main heading: #{path}" unless document.css('main h1').size == 1
  document.css('input').each do |input|
    labeled = input['aria-label'] || input['aria-labelledby'] || document.css('label').any? { |label| label['for'] == input['id'] }
    errors << "Unlabeled input in #{path}: #{input['id']}" unless labeled
    checks += 1
  end
  errors << "Missing skip link: #{path}" unless document.at_css('a[href="#main"]')
  errors << "Missing technical theme: #{path}" unless document.at_css('link[href="/assets/technical.css"]')
  checks += 1
  previous_level = 1
  document.css('.prose h2, .prose h3, .prose h4, .prose h5, .prose h6').each do |heading|
    level = heading.name[1].to_i
    errors << "Skipped heading level in #{path}: #{heading.text}" if level > previous_level + 1
    previous_level = level
    checks += 1
  end
  errors << "Accidental heading inside a list: #{path}" unless document.css('.prose li h2').empty?
  document.css('.article-toc').each do |toc|
    errors << "Empty contents in #{path}" if toc.css('a').empty?
    toc.css('a[href^="#"]').each do |link|
      fragment = URI::DEFAULT_PARSER.unescape(link['href'].delete_prefix('#'))
      errors << "Broken contents anchor in #{path}: #{fragment}" unless document.at_xpath("//*[@id=#{fragment.inspect}]")
      checks += 1
    end
  end
  document.css('.prose img').each do |image|
    errors << "Missing image description in #{path}" if image['alt'].to_s.empty?
    checks += 1
  end
  document.css('header a[href], footer a[href], .article-card a[href], img[src]').each do |node|
    url = node['href'] || node['src']
    next unless url&.start_with?('/') && !url.start_with?('//')
    target = URI::DEFAULT_PARSER.unescape(url.split(/[?#]/).first)
    destination = File.join(root, target.delete_prefix('/'))
    exists = File.file?(destination) || File.file?(File.join(destination, 'index.html'))
    errors << "Broken local URL in #{path}: #{url}" unless exists
    checks += 1
  end
end

JSON.parse(File.read(File.join(root, 'search.json')))
abort errors.join("\n") unless errors.empty?
puts "PASS: #{checks} permalink, reader, navigation, and image checks; search JSON is valid."
