import { useRef, useState } from 'react';
import { Autocomplete, Button, Form, FormItem } from '@any-design/anyui-react';
import { cities, fetchCities } from '../../citySuggestions';

const rules = {
  city: [
    {
      required: true,
      type: 'string' as const,
      triggerType: 'blur' as const,
      message: 'Enter a city',
    },
  ],
};

export default function AutocompleteDemo() {
  const [city, setCity] = useState('');
  const form = useRef<{ clearFields(): void }>(null);
  return (
    <div>
      <div className="demo-block demo-col demo-field">
        <label htmlFor="city-react">City</label>
        <Form ref={form} rules={rules} modelValue={{ city }}>
          <FormItem prop="city">
            <Autocomplete
              id="city-react"
              modelValue={city}
              onUpdateModelValue={setCity}
              options={cities}
              placeholder="Type a city"
            />
          </FormItem>
        </Form>
        <output>City: {city || 'empty'}</output>
        <Button onClick={() => form.current?.clearFields()}>Clear city</Button>
      </div>
      <div className="demo-block demo-col demo-field">
        <label htmlFor="search-react">Search the city directory</label>
        <Autocomplete
          id="search-react"
          fetchSuggestions={fetchCities}
          minLength={1}
          placeholder="Enter at least one character"
        />
      </div>
    </div>
  );
}
