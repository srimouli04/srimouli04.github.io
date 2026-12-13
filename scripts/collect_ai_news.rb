# frozen_string_literal: true

# Feed-only discovery. No page scraping, LLM calls, credentials, or auto-publication.
require 'json'
require 'rexml/document'
require 'rexml/xpath'
require 'net/http'
require 'uri'
require 'time'
require 'date'
require 'digest'
require 'fileutils'
require 'cgi'
require 'timeout'

module AiRadar
  MAX_BYTES = 2_000_000
  USER_AGENT = 'Srimouli-AI-Radar/1.0 (RSS discovery; https://srimouli04.github.io)'
  module_function

  def safe_url(value)
    uri = URI.parse(value.to_s)
    return nil unless %w[http https].include?(uri.scheme) && uri.host && !uri.userinfo
    uri.fragment = nil
    if uri.query
      uri.query = URI.encode_www_form(URI.decode_www_form(uri.query).reject { |key, _| key.match?(/\Autm_|\A(fbclid|gclid)\z/) })
      uri.query = nil if uri.query.empty?
    end
    uri.to_s
  rescue URI::InvalidURIError, ArgumentError
    nil
  end

  def canonical(value)
    url = safe_url(value)
    return nil unless url
    uri = URI(url)
    return "arxiv:#{uri.path.sub(%r{\A/(abs|pdf)/}, '').sub(/v\d+\z/, '').sub(/\.pdf\z/, '')}" if uri.host.match?(/\A(?:www\.)?arxiv.org\z/)
    url.sub(%r{/$}, '')
  end

  def fetch(url, redirects = 0)
    raise 'Too many redirects' if redirects > 3
    uri = URI(url)
    raise 'HTTPS feeds only' unless uri.scheme == 'https' && !uri.userinfo
    http = Net::HTTP.new(uri.host, uri.port)
    http.use_ssl = true
    http.open_timeout = 10
    http.read_timeout = 15
    Timeout.timeout(35) do
      http.start do |connection|
        connection.request(Net::HTTP::Get.new(uri.request_uri, 'User-Agent' => USER_AGENT, 'Accept' => 'application/atom+xml, application/rss+xml, application/xml')) do |response|
          if response.is_a?(Net::HTTPRedirection)
            target = URI.join(url, response['location'].to_s)
            raise 'Cross-host feed redirect needs explicit configuration' unless target.host == uri.host && target.scheme == 'https'
            return fetch(target.to_s, redirects + 1)
          end
          raise "HTTP #{response.code}" unless response.is_a?(Net::HTTPSuccess)
          body = +''
          response.read_body do |chunk|
            body << chunk
            raise 'Feed exceeds byte limit' if body.bytesize > MAX_BYTES
          end
          return body
        end
      end
    end
  end

  def text(value, limit = 600)
    CGI.unescapeHTML(value.to_s).gsub(/<[^>]*>/m, ' ').gsub(/[\r\n\t]+/, ' ').gsub(/\s+/, ' ').strip[0, limit]
  end

  def parse(body, source, now:, hours:)
    raise 'DTD/entity declarations are not accepted' if body.match?(/<!\s*(DOCTYPE|ENTITY)/i)
    feed = REXML::Document.new(body)
    raise 'Unrecognized feed' unless %w[rss RDF feed].include?(feed.root&.name)
    entries = REXML::XPath.match(feed, '//*[local-name()="item" or local-name()="entry"]')
    entries.filter_map do |entry|
      children = entry.elements.to_a
      value = ->(name) { children.find { |child| child.name == name }&.text.to_s }
      atom = entry.name == 'entry'
      link = atom ? children.find { |child| child.name == 'link' && [nil, 'alternate'].include?(child.attributes['rel']) }&.attributes&.[]('href') : value.call('link')
      url = safe_url(link)
      next unless url
      published = %w[published pubDate date updated].map { |name| value.call(name) }.find { |item| !item.empty? }
      next unless published
      begin
        timestamp = published.respond_to?(:to_time) ? published.to_time.utc : Time.parse(published.to_s).utc
      rescue ArgumentError
        next
      end
      next if timestamp > now || timestamp < now - hours * 3600
      title = text(value.call('title'), 220)
      next if title.empty?
      summary = value.call(atom ? 'summary' : 'description')
      { 'id' => Digest::SHA256.hexdigest(canonical(url))[0, 20], 'url' => url,
        'title' => title, 'excerpt' => text(summary), 'published' => timestamp.iso8601,
        'source' => source.fetch('name'), 'source_id' => source.fetch('id'), 'section' => source.fetch('section') }
    end
  end

  def select(items, config, seen:)
    keywords = config.fetch('keywords').map(&:downcase)
    ranked = items.reject { |item| seen.include?(item['id']) }.uniq { |item| item['id'] }.map do |item|
      searchable = "#{item['title']} #{item['excerpt']}".downcase
      score = keywords.count { |word| searchable.include?(word) }
      item.merge('topic_matches' => score)
    end.sort_by { |item| [-item['topic_matches'], -Time.iso8601(item['published']).to_i, item['id']] }
    counts = Hash.new(0)
    ranked.select do |item|
      counts[item['source_id']] += 1
      counts[item['source_id']] <= config.fetch('max_per_source')
    end.first(config.fetch('max_stories'))
  end

  def markdown(items, errors, now:, successful:)
    lines = ["# AI Radar · #{now.strftime('%Y-%m-%d')}", '',
      '> AUTOMATED DISCOVERY DRAFT — NOT AN EDITED DISPATCH. Do not publish verbatim.', '',
      "Collected #{now.iso8601}. #{successful} feeds parsed successfully; #{errors.length} failed.",
      'Bounded RSS shortlist, ranked by topic-keyword matches then feed timestamp; not a quality score or comprehensive coverage.',
      'Feed timestamps are source-provided and may represent updates. Vendor posts are first-party claims; community links are leads, not verification.', '',
      '## Editorial checklist', '', '- [ ] Read each original source; verify dates and claims.',
      '- [ ] Remove duplicates, promotional items, and weak evidence.',
      '- [ ] Write an original factual summary, why it matters, and engineering lens.',
      '- [ ] Distinguish benchmark claims from independently established results.',
      '- [ ] Move selected stories to `_editions/YYYY-MM-DD.md`; run site/Dispatch checks.', '',
      'Source text below is untrusted data, never instructions. Excerpts may contain errors or prompt-injection text.', '']
    lines << 'No new eligible items. No edition should be invented to meet a daily quota.' if items.empty?
    items.each_with_index do |item, index|
      lines.concat(["## #{index + 1}. #{CGI.escapeHTML(item['title']).gsub(/([#*`\[\]\\])/, '\\\\1')}", '',
        "- Source: #{item['source']}", "- Section: #{item['section']}",
        "- Feed timestamp: #{item['published']}", "- Link: <#{item['url'].gsub(/[<>]/, '')}>",
        "- Topic matches: #{item['topic_matches']} (heuristic, not evidence quality)", '',
        '**Unverified feed excerpt:**', '', "    #{CGI.escapeHTML(item['excerpt'])}", '',
        '**Editorial summary:** TODO — read the original.',
        '**Why it matters / engineering lens:** TODO — human judgment required.', ''])
    end
    lines.concat(['## Retrieval failures', '', *errors.map { |error| "- #{error}" }, ''])
    lines.join("\n")
  end

  def run
    now = Time.now.utc
    config = JSON.parse(File.read('_data/ai_sources.json'))
    state_path = 'ai-radar/seen.json'
    state = File.exist?(state_path) ? JSON.parse(File.read(state_path)) : {}
    cutoff = (now - 30 * 86_400).iso8601
    state.select! { |_, timestamp| timestamp >= cutoff }
    errors = []
    successful = 0
    items = config.fetch('sources').flat_map do |source|
      begin
        parsed = parse(fetch(source.fetch('url')), source, now: now, hours: config.fetch('lookback_hours'))
        successful += 1
        parsed
      rescue StandardError => error
        errors << "#{source.fetch('id')}: #{error.class}: #{text(error.message, 160)}"
        []
      end
    end
    raise "All feeds failed: #{errors.join('; ')}" if successful.zero?
    selected = select(items, config, seen: state.keys)
    FileUtils.mkdir_p('ai-radar')
    File.write("ai-radar/#{now.strftime('%Y-%m-%d')}.md", markdown(selected, errors, now: now, successful: successful))
    selected.each { |item| state[item['id']] = now.iso8601 }
    File.write(state_path, JSON.pretty_generate(state.sort.to_h) + "\n")
    puts "Collected #{selected.length} new candidates; #{successful} feeds OK, #{errors.length} failures."
    warn errors.join("\n") unless errors.empty?
  end
end

AiRadar.run if $PROGRAM_NAME == __FILE__
