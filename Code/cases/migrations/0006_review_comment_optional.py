from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("cases", "0005_registry_documents")]

    operations = [
        migrations.AlterField(
            model_name="review",
            name="comment",
            field=models.TextField(blank=True, max_length=4000, verbose_name="обоснование"),
        ),
    ]
