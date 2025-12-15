<template>
  <div class="card" style="width: 18rem;">
    <img :src="img" class="card-img-top" :alt="alt">
    <div class="card-body">
      <h5 class="card-title">{{ title }}</h5>
      <p class="card-text">{{ description }}</p>
      <a :href="link" class="btn btn-primary">Ver más</a>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    title: String,
    description: String,
    img: String,
    alt: String,
    link: String
  }
}
</script>
