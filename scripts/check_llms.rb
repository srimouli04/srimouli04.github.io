# Run after the production Jekyll build.
require 'uri'
require 'nokogiri'

root = File.expand_path('../_site', __dir__)
index = File.read(File.join(root, 'llms.txt'))
abort 'llm.txt and llms.txt must share a single generated index' unless index == File.read(File.join(root, 'llm.txt'))
abort 'Expected Markdown title' unless index.start_with?("# Srimouli Borusu\n")
abort 'Unrendered template or HTML document' if index.match?(/\{%|\{\{|<!doctype|<html/i)
links = index.scan(/\]\((https?:\/\/[^\s)]+)\)/).flatten
abort 'Missing discovery links' if links.size < 15
links.each do |link|
  uri = URI.parse(link)
  next unless uri.host == 'srimouli04.github.io'
  target = File.join(root, URI::DEFAULT_PARSER.unescape(uri.path))
  abort "Missing local index target #{link}" unless File.file?(target) || File.file?(File.join(target, 'index.html'))
end
archive = Nokogiri::HTML(File.read(File.join(root, 'writing/index.html')))
archive.css('[data-article] h3 a').each do |link|
  abort "Published writing missing from index: #{link['href']}" unless index.include?(link['href'])
end
puts "PASS: matching plain-text LLM indexes, rendered Markdown, #{links.size} links and published-writing coverage."
