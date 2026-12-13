# Run with `bundle exec ruby scripts/check_dispatch.rb` after building.
require 'yaml'
require 'date'
require 'uri'
require 'nokogiri'

root = File.expand_path('..', __dir__)
errors = []
checks = 0
files = Dir.glob(File.join(root, '_editions/*.md')).sort
files.each do |path|
  metadata = YAML.safe_load(File.read(path).split(/^---\s*$\n?/)[1], permitted_classes: [Date, Time])
  %w[title date edition_type description stories].each do |field|
    errors << "#{path}: missing #{field}" if metadata[field].nil? || metadata[field].to_s.empty?
  end
  stories = metadata['stories']
  unless stories.is_a?(Array) && !stories.empty?
    errors << "#{path}: stories must be a nonempty array"
    next
  end
  ids = []
  stories.each do |story|
    %w[id section title source_name source_url published summary why_it_matters].each do |field|
      errors << "#{path}: story missing #{field}" if story[field].to_s.strip.empty?
      checks += 1
    end
    ids << story['id']
    errors << "#{path}: unsafe story id" unless story['id'].to_s.match?(/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/)
    begin
      url = URI.parse(story['source_url'].to_s)
      errors << "#{path}: source must be an absolute HTTPS URL" unless url.scheme == 'https' && url.host && !url.userinfo
    rescue URI::InvalidURIError
      errors << "#{path}: invalid source URL"
    end
  end
  errors << "#{path}: duplicate story IDs" unless ids.uniq.size == ids.size
  slug = File.basename(path, '.md')
  output = File.join(root, '_site/dispatch', slug, 'index.html')
  unless File.file?(output)
    errors << "Missing edition output #{output}"
    next
  end
  document = Nokogiri::HTML(File.read(output))
  errors << "#{slug}: missing CSS" unless document.at_css('link[href="/assets/dispatch.css"]')
  errors << "#{slug}: incorrect story count" unless document.css('.dispatch-story').size == stories.size
  errors << "#{slug}: multiple H1s" unless document.css('main h1').size == 1
  document.css('a[href^="#"]').each do |link|
    id = link['href'].delete_prefix('#')
    errors << "#{slug}: broken anchor #{id}" unless document.css('[id]').any? { |node| node['id'] == id }
    checks += 1
  end
end

%w[dispatch/index.html dispatch/archive/index.html dispatch/feed.xml].each do |path|
  errors << "Missing #{path}" unless File.file?(File.join(root, '_site', path))
end
feed = Nokogiri::XML(File.read(File.join(root, '_site/dispatch/feed.xml'))) { |config| config.strict }
errors << 'Feed entry count differs from editions' unless feed.xpath('//*[local-name()="entry"]').size == files.size
latest = Nokogiri::HTML(File.read(File.join(root, '_site/dispatch/index.html')))
errors << 'Latest edition is missing stories' unless latest.at_css('.dispatch-story')
abort errors.join("\n") unless errors.empty?
puts "PASS: #{checks} edition-schema/anchor checks, dated pages, latest issue, stylesheet, archive, and valid Atom feed."
