<script lang="ts">
    import { enhance } from '$app/forms';
    import { invalidate } from '$app/navigation'; 
    import { tick } from 'svelte';
    
    // Importamos tipos
    import type { PageData, ActionData } from './$types';

    // Definimos el tipo de datos
    interface FailData {
        title?: string; // Usamos ? porque puede que no siempre existan
        body?: string;
        id?: string;
        error: string;
    }
    
    //  definimos el tipo de una publicacion para la lista
    type Post = { id: number, title: string, body: string, userId: number };
    
    // Usamos los tipos generados
    export let data: PageData; 
    export let form: ActionData; 

    let posts: Post[] = data.posts as Post[];
    // ID de la publicacion que se edita
    let editingPostId: number | null = null; 
    
    // valores del formulario
    let newTitle: string = (form?.create as FailData)?.title || '';
    let newBody: string = (form?.create as FailData)?.body || '';
    
    let editTitle: string = (form?.update as FailData)?.title || '';
    let editBody: string = (form?.update as FailData)?.body || '';


    // acciones
    $: if (form?.success) {
        invalidate('load:posts');
        
        if (form.newPost) {
             posts = [form.newPost as Post, ...posts]; 
             newTitle = '';
             newBody = '';
        } else if (form.updatedPost) {
             posts = posts.map(p => p.id === form.updatedPost.id ? form.updatedPost as Post : p);
             editingPostId = null;
        } else if (form.deletedId) {
             posts = posts.filter(p => p.id !== parseInt(form.deletedId));
        }
    }
    
    // Indicamos que post es de tipo Post
    async function startEdit(post: Post) {
        editingPostId = post.id;
        editTitle = post.title;
        editBody = post.body;
        await tick(); 
    }
</script>

<style>
    /* Estilos B) */
    .post-list { display: grid; gap: 20px; }
    .post-card { border: 1px solid #ccc; padding: 15px; border-radius: 8px; }
    .form-container { background: #f4f4f4; padding: 20px; border-radius: 8px; margin-bottom: 30px; }
    .error { color: red; margin-bottom: 10px; font-weight: bold; }
    label { display: block; margin-top: 10px; }
    input[type="text"], textarea { width: 100%; padding: 8px; margin-top: 5px; box-sizing: border-box; }
    button { padding: 8px 15px; margin-right: 10px; cursor: pointer; }
</style>

<svelte:head>
    <title>SvelteKit CRUD Posts</title>
</svelte:head>

<h1>Aplicacion blog</h1>

<div class="form-container">
    <h2>Crear nueva Publicacion</h2>
    
    {#if form?.create?.error}
        <p class="error">{form.create.error}</p>
    {/if}

    <form method="POST" action="?/crear" use:enhance>
        
        <label for="title">Título:</label>
        <input type="text" id="title" name="title" bind:value={newTitle}>

        <label for="body">Cuerpo:</label>
        <textarea id="body" name="body" rows="4" bind:value={newBody}></textarea>
        
        <button type="submit" disabled={!newTitle || !newBody}>Publicar</button>
    </form>
</div>

<hr />

<h2>Lista de publicaciones</h2>

{#if posts.length === 0}
    <p>Cargando publicaciones</p>
{:else}
    <div class="post-list">
        {#each posts as post (post.id)}
            <div class="post-card">
                {#if editingPostId === post.id}
                    <div class="form-container">
                        <h3>Editando publicacion ID= {post.id}</h3>
                        
                        {#if form?.update?.error && parseInt((form.update as FailData).id ?? '') === post.id}
                            <p class="error">{form.update.error}</p>
                        {/if}
                        
                        <form method="POST" action="?/actualizar" use:enhance>
                            <input type="hidden" name="id" value={post.id}>
                            
                            <label for="title_edit_{post.id}">Titulo:</label>
                            <input type="text" id="title_edit_{post.id}" name="title_edit" bind:value={editTitle}>
                            
                            <label for="body_edit_{post.id}">Cuerpo:</label>
                            <textarea id="body_edit_{post.id}" name="body_edit" rows="3" bind:value={editBody}></textarea>
                            
                            <button type="submit">Guardar</button>
                            <button type="button" on:click={() => editingPostId = null}>Cancelar</button>
                        </form>
                    </div>
                {:else}
                    <h4>ID: {post.id}</h4>
                    <h3>{post.title}</h3>
                    <p>{post.body}</p>
                    
                    <button on:click={() => startEdit(post)}>Editar</button>

                    <form method="POST" action="?/eliminar" use:enhance style="display: inline-block;">
                        <input type="hidden" name="id_delete" value={post.id}>
                        <button type="submit" on:click={() => confirm('eliminar esta publicacion?')}>
                            Eliminar
                        </button>
                    </form>
                {/if}
            </div>
        {/each}
    </div>
{/if}