from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("imports", "0001_initial")]

    operations = [
        migrations.AddField(
            model_name="importbatch",
            name="upload_comment",
            field=models.TextField(blank=True, verbose_name="комментарий к загрузке"),
        ),
    ]
