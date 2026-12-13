# frozen_string_literal: true
require 'minitest/autorun'
require_relative 'collect_ai_news'

class AiRadarTest < Minitest::Test
  NOW = Time.utc(2026, 12, 13, 12)
  SOURCE = { 'id' => 'test', 'name' => 'Test feed', 'section' => 'Research' }.freeze

  def rss(date: 'Sun, 13 Dec 2026 10:00:00 GMT', url: 'https://example.org/item?utm_source=test', title: 'Inference research')
    "<rss version=\"2.0\"><channel><title>Test</title><link>https://example.org</link><description>Feed</description><item><title>#{title}</title><link>#{url}</link><pubDate>#{date}</pubDate><description>Evaluation &amp;lt;b&amp;gt;details&amp;lt;/b&amp;gt;</description></item></channel></rss>"
  end

  def parse(body)
    AiRadar.parse(body, SOURCE, now: NOW, hours: 72)
  end

  def test_rss_and_tracking_removal
    result = parse(rss).first
    assert_equal 'https://example.org/item', result['url']
    assert_equal '2026-12-13T10:00:00Z', result['published']
    assert_equal 20, result['id'].length
  end

  def test_atom
    feed = '<feed xmlns="http://www.w3.org/2005/Atom"><title>AI</title><id>urn:test</id><updated>2026-12-13T10:00:00Z</updated><entry><title>Agent evaluation</title><id>urn:item</id><link href="https://example.org/atom"/><updated>2026-12-13T10:00:00Z</updated><summary>Test summary</summary></entry></feed>'
    assert_equal 'Agent evaluation', parse(feed).first['title']
  end

  def test_stale_future_and_missing_dates
    assert_empty parse(rss(date: 'Sun, 01 Nov 2026 10:00:00 GMT'))
    assert_empty parse(rss(date: 'Mon, 14 Dec 2026 10:00:00 GMT'))
    assert_empty parse(rss.sub(/<pubDate>.*?<\/pubDate>/, ''))
  end

  def test_unsafe_links_and_entities
    assert_empty parse(rss(url: 'javascript:alert(1)'))
    assert_nil AiRadar.safe_url('https://user:password@example.org')
    assert_raises(RuntimeError) { parse('<!DOCTYPE feed><feed/>') }
    assert_equal AiRadar.canonical('https://arxiv.org/abs/2601.00001v2'), AiRadar.canonical('https://arxiv.org/pdf/2601.00001')
  end

  def test_deduplication_and_caps
    first = parse(rss).first
    second = first.merge('id' => 'second', 'source_id' => 'other')
    config = { 'keywords' => ['inference'], 'max_per_source' => 1, 'max_stories' => 2 }
    selected = AiRadar.select([first, first, first.merge('id' => 'third'), second], config, seen: [])
    assert_equal 2, selected.length
    assert_equal ['second'], AiRadar.select([first, second], config, seen: [first['id']]).map { |item| item['id'] }
  end

  def test_markdown_is_explicitly_unreviewed_and_not_an_edition
    output = AiRadar.markdown([], ['feed: HTTP 503'], now: NOW, successful: 1)
    assert_includes output, 'NOT AN EDITED DISPATCH'
    assert_includes output, 'No new eligible items'
    assert_includes output, 'feed: HTTP 503'
    refute output.start_with?('---')
  end
end
