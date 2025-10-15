import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { api, Post, Platform } from '../lib/api'
import { Plus, Calendar, Send, Edit, Trash2, Twitter, Linkedin, Instagram, Facebook } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export default function PostsManager() {
  const [posts, setPosts] = useState<Post[]>([])
  const [platforms, setPlatforms] = useState<Platform[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingPost, setEditingPost] = useState<Post | null>(null)
  const [filterPlatform, setFilterPlatform] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const { toast } = useToast()

  const [formData, setFormData] = useState<Partial<Post>>({
    platform: 'twitter',
    content: '',
    status: 'draft',
  })

  useEffect(() => {
    loadData()
  }, [filterPlatform, filterStatus])

  const loadData = async () => {
    setLoading(true)
    try {
      const [postsData, platformsData] = await Promise.all([
        api.getPosts(
          filterPlatform !== 'all' ? filterPlatform : undefined,
          filterStatus !== 'all' ? filterStatus : undefined
        ),
        api.getPlatforms()
      ])
      setPosts(postsData.posts)
      setPlatforms(platformsData.platforms)
    } catch (error) {
      console.error('Failed to load posts:', error)
      toast({
        title: 'Error',
        description: 'Failed to load posts',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      if (editingPost?.id) {
        await api.updatePost(editingPost.id, formData as Post)
        toast({ title: 'Success', description: 'Post updated successfully' })
      } else {
        await api.createPost(formData as Post)
        toast({ title: 'Success', description: 'Post created successfully' })
      }
      setIsDialogOpen(false)
      resetForm()
      loadData()
    } catch (error) {
      console.error('Failed to save post:', error)
      toast({
        title: 'Error',
        description: 'Failed to save post',
        variant: 'destructive',
      })
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this post?')) return
    try {
      await api.deletePost(id)
      toast({ title: 'Success', description: 'Post deleted successfully' })
      loadData()
    } catch (error) {
      console.error('Failed to delete post:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete post',
        variant: 'destructive',
      })
    }
  }

  const handlePublish = async (id: string) => {
    try {
      await api.publishPost(id)
      toast({ title: 'Success', description: 'Post published successfully' })
      loadData()
    } catch (error) {
      console.error('Failed to publish post:', error)
      toast({
        title: 'Error',
        description: 'Failed to publish post',
        variant: 'destructive',
      })
    }
  }

  const resetForm = () => {
    setFormData({
      platform: 'twitter',
      content: '',
      status: 'draft',
    })
    setEditingPost(null)
  }

  const openDialog = (post?: Post) => {
    if (post) {
      setEditingPost(post)
      setFormData(post)
    } else {
      resetForm()
    }
    setIsDialogOpen(true)
  }

  const getPlatformIcon = (platform: string) => {
    const icons: Record<string, any> = {
      twitter: Twitter,
      linkedin: Linkedin,
      instagram: Instagram,
      facebook: Facebook,
    }
    const Icon = icons[platform.toLowerCase()] || Twitter
    return <Icon className="w-4 h-4" />
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'bg-slate-100 text-slate-700',
      scheduled: 'bg-blue-100 text-blue-700',
      published: 'bg-green-100 text-green-700',
      failed: 'bg-red-100 text-red-700',
    }
    return (
      <Badge className={colors[status] || 'bg-slate-100 text-slate-700'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Posts Manager</h2>
          <p className="text-slate-500 mt-1">Create and manage social media posts</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog()} className="gap-2">
              <Plus className="w-4 h-4" />
              New Post
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{editingPost ? 'Edit Post' : 'Create New Post'}</DialogTitle>
              <DialogDescription>
                {editingPost ? 'Update your post details' : 'Create a new social media post'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Platform</label>
                <Select
                  value={formData.platform}
                  onValueChange={(value) => setFormData({ ...formData, platform: value })}
                >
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
              <div className="space-y-2">
                <label className="text-sm font-medium">Content</label>
                <Textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="What's on your mind?"
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Media URL</label>
                <Input
                  value={formData.media_url || ''}
                  onChange={(e) => setFormData({ ...formData, media_url: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Scheduled Time</label>
                <Input
                  type="datetime-local"
                  value={formData.scheduled_time || ''}
                  onChange={(e) => setFormData({ ...formData, scheduled_time: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4">
        <Select value={filterPlatform} onValueChange={setFilterPlatform}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by platform" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Platforms</SelectItem>
            {platforms.map((platform) => (
              <SelectItem key={platform.id} value={platform.id}>
                {platform.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="published">Published</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-slate-500">Loading posts...</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.length === 0 ? (
            <Card className="col-span-full">
              <CardContent className="flex items-center justify-center h-64">
                <div className="text-center">
                  <p className="text-slate-500 mb-4">No posts found</p>
                  <Button onClick={() => openDialog()}>Create your first post</Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            posts.map((post) => (
              <Card key={post.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {getPlatformIcon(post.platform)}
                      <CardTitle className="text-base">
                        {post.platform.charAt(0).toUpperCase() + post.platform.slice(1)}
                      </CardTitle>
                    </div>
                    {getStatusBadge(post.status)}
                  </div>
                  <CardDescription className="line-clamp-3 mt-2">
                    {post.content}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-slate-500">
                      {post.scheduled_time && (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(post.scheduled_time).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {post.status !== 'published' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handlePublish(post.id!)}
                        >
                          <Send className="w-3 h-3" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openDialog(post)}
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(post.id!)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  )
}
