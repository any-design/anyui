<script lang="ts">
  import { Autocomplete, Button, Form, FormItem } from '@any-design/anyui-svelte';
  import { cities, fetchCities } from '../../citySuggestions';
  let city = $state('');
  let form = $state<{ clearFields(): void }>();
  const rules = { city: [{ required: true, type: 'string' as const, triggerType: 'blur' as const, message: 'Enter a city' }] };
</script>
<div>
  <div class="demo-block demo-col demo-field">
    <label for="city-svelte">City</label>
    <Form bind:this={form} {rules} modelValue={{ city }}>
      <FormItem prop="city"><Autocomplete id="city-svelte" bind:modelValue={city} options={cities} placeholder="Type a city" /></FormItem>
    </Form>
    <output>City: {city || 'empty'}</output>
    <Button onClick={() => form?.clearFields()}>Clear city</Button>
  </div>
  <div class="demo-block demo-col demo-field">
    <label for="search-svelte">Search the city directory</label>
    <Autocomplete id="search-svelte" fetchSuggestions={fetchCities} minLength={1} placeholder="Enter at least one character" />
  </div>
</div>
