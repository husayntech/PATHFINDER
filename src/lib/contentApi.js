import { supabase } from './supabase'

export async function fetchContentRows() {
  const { data, error } = await supabase
    .from('content')
    .select('key,section,kind,label,published,draft')
  if (error) throw error
  return data ?? []
}

export async function fetchRole(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data?.role ?? null
}

export async function fetchEditingEnabled() {
  const { data, error } = await supabase
    .from('site_settings')
    .select('editing_enabled')
    .eq('id', 1)
    .maybeSingle()
  if (error) throw error
  return Boolean(data?.editing_enabled)
}

export async function saveEditingEnabled(enabled, userId) {
  const { error } = await supabase
    .from('site_settings')
    .update({ editing_enabled: enabled, updated_by: userId })
    .eq('id', 1)
  if (error) throw error
}

export async function writeDrafts(items, userId) {
  const { error } = await supabase.from('content').upsert(
    items.map((item) => ({
      key: item.key,
      section: item.section,
      kind: item.kind,
      label: item.label,
      draft: item.value,
      updated_by: userId,
    })),
    { onConflict: 'key' }
  )
  if (error) throw error
}

export async function publishItems(items, user) {
  const { error } = await supabase.from('content').upsert(
    items.map((item) => ({
      key: item.key,
      section: item.section,
      kind: item.kind,
      label: item.label,
      published: item.value,
      draft: null,
      updated_by: user.id,
    })),
    { onConflict: 'key' }
  )
  if (error) throw error

  const { error: revisionError } = await supabase.from('content_revisions').insert(
    items.map((item) => ({
      content_key: item.key,
      value: item.value,
      action: 'publish',
      created_by: user.id,
      created_by_email: user.email ?? null,
    }))
  )
  if (revisionError) throw revisionError
}

export async function clearDrafts(keys) {
  if (!keys.length) return
  const { error } = await supabase.from('content').update({ draft: null }).in('key', keys)
  if (error) throw error
}

export async function fetchRevisions() {
  const { data, error } = await supabase
    .from('content_revisions')
    .select('id,content_key,value,action,created_at,created_by_email')
    .order('created_at', { ascending: false })
    .limit(60)
  if (error) throw error
  return data ?? []
}

export async function restoreRevision(revision, user) {
  const { error } = await supabase
    .from('content')
    .update({ published: revision.value, draft: null, updated_by: user.id })
    .eq('key', revision.content_key)
  if (error) throw error

  const { error: revisionError } = await supabase.from('content_revisions').insert({
    content_key: revision.content_key,
    value: revision.value,
    action: 'restore',
    created_by: user.id,
    created_by_email: user.email ?? null,
  })
  if (revisionError) throw revisionError
}

export async function uploadImage(file) {
  const extension = (file.name.split('.').pop() || 'jpg').toLowerCase()
  const path = `content/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`
  const { error } = await supabase.storage.from('site-images').upload(path, file, {
    cacheControl: '31536000',
    upsert: false,
  })
  if (error) throw error
  const { data } = supabase.storage.from('site-images').getPublicUrl(path)
  return data.publicUrl
}
