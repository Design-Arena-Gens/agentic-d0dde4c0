import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { api, Platform, ContentSuggestion } from '../lib/api'
import { Sparkles, Copy, RefreshCw, Send } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export default function ContentGenerator() {
  const [platforms, setPlatforms] = useState<Platform[]>([])
  const [topic, setTopic] = useState('')
  const [selectedPlatform, setSelectedPlatform] = useState('twitter')
  const [suggestions, setSuggestions] = useState<ContentSuggestion | null>(null)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadPlatforms()
  }, [])

  const loadPlatforms = async () => {
    try {
      const data = await api.getPlatforms()
      setPlatforms(data.platforms)
    } catch (error) {
      console.error('Failed to load platforms:', error)
    }
  }

  const generateContent = async () => {
    if (!topic.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a topic',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    try {
      const data = await api.suggestContent(topic, selectedPlatform)
      setSuggestions(data)
      toast({
        title: 'Success',
        description: 'Content suggestions generated!',
      })
    } catch (error) {
      console.error('Failed to generate content:', error)
      toast({
        title: 'Error',
        description: 'Failed to generate content suggestions',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: 'Copied!',
      description: 'Content copied to clipboard',
    })
  }

  const createPost = async (content: string) => {
    try {
      await api.createPost({
        platform: selectedPlatform,
        content,
        status: 'draft',
      })
      toast({
        title: 'Success',
        description: 'Post created as draft',
      })
    } catch (error) {
      console.error('Failed to create post:', error)
      toast({
        title: 'Error',
        description: 'Failed to create post',
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-slate-900">AI Content Generator</h2>
        <p className="text-slate-500 mt-1">Generate engaging content ideas for your social media</p>
      </div>

      <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            Generate Content
          </CardTitle>
          <CardDescription>Enter a topic and select a platform to generate content ideas</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Topic or Theme</label>
            <Input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., artificial intelligence, sustainability, digital marketing..."
              onKeyDown={(e) => e.key === 'Enter' && generateContent()}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Platform</label>
            <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {platforms.map((platform) => (
                  <SelectItem key={platform.id} value={platform.id}>
                    {platform.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={generateContent} disabled={loading} className="w-full gap-2">
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Content Ideas
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {suggestions && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-slate-900">
              Content Suggestions for {suggestions.platform.charAt(0).toUpperCase() + suggestions.platform.slice(1)}
            </h3>
            <Button variant="outline" size="sm" onClick={generateContent} disabled={loading}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Regenerate
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {suggestions.suggestions.map((suggestion, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-slate-600">
                    Suggestion {index + 1}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-700 mb-4 min-h-24">{suggestion}</p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(suggestion)}
                      className="flex-1"
                    >
                      <Copy className="w-3 h-3 mr-1" />
                      Copy
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => createPost(suggestion)}
                    >
                      <Send className="w-3 h-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {!suggestions && !loading && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center h-64 text-center">
            <Sparkles className="w-16 h-16 text-slate-300 mb-4" />
            <p className="text-slate-500 text-lg mb-2">Ready to create amazing content?</p>
            <p className="text-slate-400 text-sm">
              Enter a topic above and let AI generate engaging content ideas for your social media
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
