'use client';

import { useState } from 'react';
import {
    ArrowUpRight,
    Mail,
    Camera,
    BriefcaseBusiness,
    Globe,
} from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { SectionTitle } from '../components/SectionTitle';
import { club } from '../data/club';

export function Contact() {
    const [state, setState] = useState<
        'idle' | 'sending' | 'done' | 'error'
    >('idle');

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        setState('sending');

        const form = e.currentTarget;
        const formData = new FormData(form);

        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            department: formData.get('department'),
            message: formData.get('message'),
        };

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Failed to send message');
            }

            setState('done');
            form.reset();
        } catch (error) {
            console.error('Contact form error:', error);
            setState('error');
        }
    };

    return (
        <section
            id="contact"
            className="content-section contact-section"
        >
            <SectionTitle
                node="07"
                label="COMMUNICATION CHANNEL"
                title="Establish connection."
            />

            <div className="contact-layout">
                <div>
                    <p className="large-copy">
                        A question. An idea.
                        <br />
                        Your first hello.
                    </p>

                    <p className="muted">
                        You don’t need to know everything.
                        <br />
                        You just need to be curious.
                    </p>

                    <div className="contact-links">
                        {[
                            {
                                name: 'Email',
                                value: club.email,
                                icon: Mail,
                            },
                            {
                                name: 'Instagram',
                                value: club.instagram,
                                icon: Camera,
                            },
                            {
                                name: 'LinkedIn',
                                value: club.linkedin,
                                icon: BriefcaseBusiness,
                            },
                            {
                                name: 'College website',
                                value: club.website,
                                icon: Globe,
                            },
                        ].map(({ name, value, icon: Icon }) =>
                            value ? (
                                <a
                                    key={name}
                                    href={
                                        name === 'Email'
                                            ? 'mailto:' + value
                                            : value
                                    }
                                    target={
                                        name === 'Email'
                                            ? undefined
                                            : '_blank'
                                    }
                                    rel="noopener noreferrer"
                                >
                                    <Icon size={17} />
                                    {name}
                                    <ArrowUpRight size={15} />
                                </a>
                            ) : (
                                <div key={name}>
                                    <Icon size={17} />
                                    {name}
                                    <small>[NOT CONFIGURED]</small>
                                </div>
                            )
                        )}
                    </div>
                </div>

                <form
                    className="contact-form"
                    onSubmit={handleSubmit}
                >
                    <div className="form-row">
                        <label>
                            NAME
                            <Input
                                name="name"
                                required
                                minLength={2}
                                maxLength={100}
                                placeholder="Your name"
                                autoComplete="name"
                            />
                        </label>

                        <label>
                            EMAIL
                            <Input
                                name="email"
                                required
                                type="email"
                                maxLength={150}
                                placeholder="you@example.com"
                                autoComplete="email"
                            />
                        </label>
                    </div>

                    <label>
                        DEPARTMENT
                        <Input
                            name="department"
                            required
                            maxLength={120}
                            placeholder="Your department / year"
                        />
                    </label>

                    <label>
                        MESSAGE
                        <Textarea
                            name="message"
                            required
                            minLength={10}
                            maxLength={2000}
                            rows={5}
                            placeholder="What’s on your mind?"
                        />
                    </label>

                    <button
                        type="submit"
                        className="primary-button"
                        disabled={state === 'sending'}
                    >
                        {state === 'sending'
                            ? 'TRANSMITTING...'
                            : 'SEND TRANSMISSION'}

                        <ArrowUpRight size={17} />
                    </button>

                    <p
                        role="status"
                        className={
                            state === 'error'
                                ? 'error'
                                : 'green'
                        }
                    >
                        {state === 'done'
                            ? 'TRANSMISSION COMPLETE. Message sent successfully.'
                            : ''}

                        {state === 'error'
                            ? 'TRANSMISSION FAILED. Please try again.'
                            : ''}
                    </p>
                </form>
            </div>
        </section>
    );
}

