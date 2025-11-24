import { fail, redirect } from '@sveltejs/kit';
const API_BASE_URL = 'https://jsonplaceholder.typicode.com/posts';

// Publicaciones
/** 
 * xD
 *
 * @type {import('./$types').PageServerLoad} */
export async function load({ fetch }) {
    console.log('cargando publicaciones');
    const response = await fetch(API_BASE_URL);

    if (!response.ok) {
        console.error('error al cargar posts :P', response.status);
        return { posts: [] };
    }
//LImitaciones en las publicaiones
    const allPosts = await response.json();
    const limitedPosts = allPosts.slice(0, 50);
    return {
        posts: limitedPosts
    };
}

// Acciones de formularios
export const actions = {
    // Crear publicacion
    crear: async ({ request }) => {
        const formData = await request.formData();
        const title = formData.get('title')?.toString();
        const body = formData.get('body')?.toString();

        // Validacion
        if (!title || title.trim() === '') {
            return fail(400, { create: { title, body, error: 'titulo es obligatorio' } });
        }
        if (!body || body.trim() === '') {
            return fail(400, { create: { title, body, error: 'texto es obligatorio' } });
        }
        const newPost = { title, body, userId: 1 };
        
        // Simular el post
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            body: JSON.stringify(newPost),
            headers: { 'Content-type': 'application/json; charset=UTF-8' }
        });

        if (!response.ok) {
            return fail(500, { create: { ...newPost, error: 'Error' } });
        }
        
        // devuelve el nuevo objeto
        const postData = await response.json();
        return { success: true, newPost: postData };
    },

    // actualizacion de la publicaion
    actualizar: async ({ request }) => {
        const formData = await request.formData();
        const id = formData.get('id')?.toString();
        const title = formData.get('title_edit')?.toString();
        const body = formData.get('body_edit')?.toString();

        //Validacion
        if (!title || title.trim() === '') {
            return fail(400, { update: { id, title, body, error: 'titulo es obligatorio' } });
        }
        if (!body || body.trim() === '') {
            return fail(400, { update: { id, title, body, error: 'texto es obligatorio' } });
        }
        if (!id) {
             return fail(400, { update: { error: 'error en ID' } });
        }

        const updatedPost = { id, title, body, userId: 1 };

        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updatedPost),
            headers: { 'Content-type': 'application/json; charset=UTF-8' }
        });

        if (!response.ok) {
            return fail(500, { update: { ...updatedPost, error: 'Error al actualizar' } });
        }

        // devuelve el objeto actualizado
        const postData = await response.json();
        return { success: true, updatedPost: postData };
    },
    
    //eliminar
    eliminar: async ({ request }) => {
        const formData = await request.formData();
        const id = formData.get('id_delete')?.toString();

        if (!id) {
             return fail(400, { delete: { error: 'eliminar ID' } });
        }

        // Simular el eliminar
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
             return fail(500, { delete: { error: 'Error al eliminar' } });
        }
        return { success: true, deletedId: id }; // Ya eliminado
    }
};